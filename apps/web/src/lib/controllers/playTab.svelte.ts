import type { EquipmentItem, PlayState, SpectreBuild, StatKey } from '@cavalry-gen/shared-types';
import { EQUIPMENT_TABLES, formationTable, migratePlayState } from '@cavalry-gen/shared-types';
import { untrack } from 'svelte';
import { diceOverlay } from '$lib/stores/diceOverlay.svelte.js';
import { computeOverload, getCapacity } from '$lib/utils/buildEntries.js';

const STAT_SPEC_LABELS: Record<string, StatKey> = {
	СОМ: 'som',
	МОТ: 'mot',
	КОГ: 'koh',
	ЦІЛ: 'tsil',
	Мобільність: 'mot',
	Соматика: 'som',
	'Соматика (СОМ)': 'som',
	'Моторика (МОТ)': 'mot',
	'Когніція (КОГ)': 'koh',
	'Цілісність (ЦІЛ)': 'tsil',
};

const EQUIPMENT_NON_BONUS_LABELS = new Set(['Цінність', 'Дистанція', 'Шкода']);

const CLAMPS = {
	STAT_ADJUSTMENT: { min: -3 },
	EFFECTIVE_STAT: { min: -2, max: 8 },
	MOB_ADJUSTMENT: { min: -5 },
	MOB_CURRENT: { min: 8, max: 24 },
	BACKLASH: { min: 0 },
	BALANCE: { min: 0 },
	STK: { min: 0 },
	ALOSTASIS: { min: 0 },
} as const;

/** Defensive ceiling for counters with no rules-defined maximum. */
export const DEFENSIVE_MAX = 99;

/** Defensive ceiling for recorded failures (UI sanity only, never a gameplay cap). */
export const ALOSTASIS_PHRASE_LIMIT = 30;

export type DetectedBonus = {
	name: string;
	description: string;
	source: 'formation' | 'equipment';
};

export class PlayTabController {
	#getBuild: () => SpectreBuild;
	#onSave: (build: SpectreBuild) => void;
	#dispose: (() => void) | null = null;

	playState = $state<PlayState>({} as PlayState);

	constructor(getBuild: () => SpectreBuild, onSave: (build: SpectreBuild) => void) {
		this.#getBuild = getBuild;
		this.#onSave = onSave;

		const build = getBuild();
		const maxStk = 6 + (build.stats?.som?.total ?? 0);
		const migrated = migratePlayState(build.playState);

		const equipmentItems = build.equipment ?? [];
		const defaultCarried = equipmentItems.map((item, i) => item.name ?? String(i));
		const carried = migrated.equipmentCarried?.length ? migrated.equipmentCarried : defaultCarried;

		this.playState = {
			...migrated,
			stkCurrent: migrated.stkCurrent ?? maxStk,
			notes:
				typeof migrated.notes === 'string'
					? [
							{
								id: crypto.randomUUID(),
								text: migrated.notes,
								createdAt: new Date().toISOString(),
							},
						]
					: migrated.notes,
			equipmentCarried: carried,
			statAdjustments: migrated.statAdjustments ?? { som: 0, mot: 0, koh: 0, tsil: 0 },
			lostMemoryIndices: migrated.lostMemoryIndices ?? [],
			alostasisPhrases: migrated.alostasisPhrases ?? [],
			alostasisCurrent: (migrated.alostasisPhrases ?? []).length,
		};

		// Legacy data could hold failures beyond the current maximum. Convert the
		// excess immediately so the pool starts in a settled state.
		if (this.alostasisOverflow > 0) {
			this.convertOverflowToBacklash();
		}

		// Keep the root cleanup so the effect is torn down when the play tab
		// unmounts; otherwise every remount leaves another live effect saving
		// into the same build.
		this.#dispose = $effect.root(() => {
			$effect(() => {
				const playState = $state.snapshot(this.playState);
				untrack(() => {
					// Do not mutate the localStorage proxy here: it re-parses on every
					// read and bumps #version on every write, which invalidates the
					// whole play tab on each tracker click. Hand the parent a plain
					// build snapshot instead and let the library persist it.
					this.#onSave({ ...this.#getBuild(), playState });
				});
			});
		});
	}

	get build(): SpectreBuild {
		return this.#getBuild();
	}

	/** Stops the persistence effect. Called by the owning component on destroy. */
	dispose(): void {
		this.#dispose?.();
		this.#dispose = null;
	}

	// Stats

	baseStatTotal(key: StatKey): number {
		return this.build.stats?.[key]?.total ?? 0;
	}

	statAdjustment(key: StatKey): number {
		return this.playState.statAdjustments?.[key] ?? 0;
	}

	equipmentStatMod(key: StatKey): number {
		let sum = 0;
		for (const item of this.allCarriedItems) {
			const entry = this.#getEquipmentEntry(item);
			if (!entry?.specs) continue;
			for (const spec of entry.specs) {
				const statKey = STAT_SPEC_LABELS[spec.label];
				if (statKey !== key) continue;
				const value = String(spec.value).trim();
				const match = value.match(/^([+-]?)(\d+)$/);
				if (!match) continue;
				const sign = match[1] === '-' ? -1 : 1;
				const amount = Number(match[2]);
				sum += sign * amount;
			}
		}
		return sum;
	}

	effectiveStatTotal(key: StatKey): number {
		const raw = this.baseStatTotal(key) + this.equipmentStatMod(key) + this.statAdjustment(key);
		return Math.max(CLAMPS.EFFECTIVE_STAT.min, Math.min(CLAMPS.EFFECTIVE_STAT.max, raw));
	}

	/** Effective total that `adjustStat(key, delta)` would produce. */
	previewEffectiveStatTotal(key: StatKey, delta: number): number {
		const current = this.playState.statAdjustments?.[key] ?? 0;
		const next = current + delta;
		const clamped = Math.max(CLAMPS.STAT_ADJUSTMENT.min, next);
		const base = this.baseStatTotal(key) + this.equipmentStatMod(key);
		const effectiveTotal = base + clamped;
		const boundedAdjustment =
			effectiveTotal < CLAMPS.EFFECTIVE_STAT.min
				? CLAMPS.EFFECTIVE_STAT.min - base
				: effectiveTotal > CLAMPS.EFFECTIVE_STAT.max
					? CLAMPS.EFFECTIVE_STAT.max - base
					: clamped;
		return base + boundedAdjustment;
	}

	adjustStat(key: StatKey, delta: number): void {
		this.playState = {
			...this.playState,
			statAdjustments: {
				...this.playState.statAdjustments,
				[key]:
					this.previewEffectiveStatTotal(key, delta) -
					this.baseStatTotal(key) -
					this.equipmentStatMod(key),
			},
		};
	}

	// Derived values

	get stkMax(): number {
		return 6 + this.effectiveStatTotal('som');
	}

	get mobBase(): number {
		return 13 + this.effectiveStatTotal('mot');
	}

	get alostasisMax(): number {
		return Math.max(0, this.effectiveStatTotal('tsil')) + 1;
	}

	/** Maximum that `adjustStat('tsil', delta)` would produce. */
	previewAlostasisMax(delta: number): number {
		return Math.max(0, this.previewEffectiveStatTotal('tsil', delta)) + 1;
	}

	get capacity(): number {
		return getCapacity(this.effectiveStatTotal('som'));
	}

	get baselineSlots(): number {
		return EQUIPMENT_TABLES.baseline.reduce((sum, item) => sum + item.slots, 0);
	}

	get carriedItems(): EquipmentItem[] {
		return (this.build.equipment ?? []).filter((_, i) =>
			(this.playState.equipmentCarried ?? []).includes(String(i))
		);
	}

	get allCarriedItems(): EquipmentItem[] {
		const baseline = EQUIPMENT_TABLES.baseline.map((entry) => ({
			source: 'chosen' as const,
			table: 'baseline' as const,
			name: entry.name,
			slots: entry.slots,
		}));
		return [...baseline, ...this.carriedItems];
	}

	get additionalSlots(): number {
		return (this.build.equipment ?? []).reduce((sum, item) => sum + (item.slots ?? 1), 0);
	}

	get carriedAdditionalSlots(): number {
		return this.carriedItems.reduce((sum, item) => sum + (item.slots ?? 1), 0);
	}

	get totalSlots(): number {
		return this.baselineSlots + this.carriedAdditionalSlots;
	}

	get inventorySlots(): number {
		return this.baselineSlots + this.additionalSlots;
	}

	/** Overload penalty derived from carried gear. Reduces mobility (МОБ). */
	get mobPenalty(): number {
		return computeOverload(this.totalSlots - this.capacity);
	}

	get mobAdjustment(): number {
		return this.playState.mobAdjustment ?? 0;
	}

	adjustMob(delta: number): void {
		const min = Math.max(CLAMPS.MOB_ADJUSTMENT.min, CLAMPS.MOB_CURRENT.min - this.mobBase);
		const max = CLAMPS.MOB_CURRENT.max - this.mobBase;
		const current = this.playState.mobAdjustment ?? 0;
		this.playState = {
			...this.playState,
			mobAdjustment: Math.max(min, Math.min(max, current + delta)),
		};
	}

	get boundedMobAdjustment(): number {
		const min = Math.max(CLAMPS.MOB_ADJUSTMENT.min, CLAMPS.MOB_CURRENT.min - this.mobBase);
		const max = CLAMPS.MOB_CURRENT.max - this.mobBase;
		return Math.max(min, Math.min(max, this.playState.mobAdjustment ?? 0));
	}

	get mobAdjustmentMin(): number {
		return Math.max(CLAMPS.MOB_ADJUSTMENT.min, CLAMPS.MOB_CURRENT.min - this.mobBase);
	}

	get mobAdjustmentMax(): number {
		return CLAMPS.MOB_CURRENT.max - this.mobBase;
	}

	get mobCurrent(): number {
		return this.mobBase + this.boundedMobAdjustment - this.mobPenalty;
	}

	get mobModifier(): number {
		return this.mobCurrent - this.mobBase;
	}

	get resonanceCount(): number {
		return this.playState.resonanceCount ?? 0;
	}

	get dissonanceCount(): number {
		return this.playState.dissonanceCount ?? 0;
	}

	get netResonance(): number {
		return Math.max(0, this.resonanceCount - this.dissonanceCount);
	}

	get netDissonance(): number {
		return Math.max(0, this.dissonanceCount - this.resonanceCount);
	}

	get bonusMod(): number {
		return Math.min(4, Math.max(0, (this.netResonance - 1) * 2));
	}

	get penaltyMod(): number {
		return Math.min(4, Math.max(0, (this.netDissonance - 1) * 2));
	}

	// Bonuses

	get detectedBonuses(): DetectedBonus[] {
		const bonuses: DetectedBonus[] = [];

		const formation = this.build.formation;
		if (formation) {
			const entry = formationTable.find((f) => f.key === formation);
			if (entry?.ability) {
				bonuses.push({
					name: entry.name,
					description: entry.ability,
					source: 'formation',
				});
			}
		}

		for (const item of this.allCarriedItems) {
			const entry = this.#getEquipmentEntry(item);
			if (!entry?.specs) continue;
			for (const spec of entry.specs) {
				if (STAT_SPEC_LABELS[spec.label]) continue;
				if (EQUIPMENT_NON_BONUS_LABELS.has(spec.label)) continue;
				bonuses.push({
					name: item.name ?? '',
					description: `${spec.label} ${spec.value}`,
					source: 'equipment',
				});
			}
		}

		return bonuses;
	}

	#getEquipmentEntry(item: EquipmentItem) {
		return EQUIPMENT_TABLES[item.table]?.find((e) => e.name === item.name);
	}

	// STK

	adjustStk(delta: number): void {
		const current = this.playState.stkCurrent ?? this.stkMax;
		const next = Math.max(CLAMPS.STK.min, Math.min(this.stkMax, current + delta));
		this.playState = { ...this.playState, stkCurrent: next };
	}

	setStk(val: number): void {
		this.playState = {
			...this.playState,
			stkCurrent: Math.max(CLAMPS.STK.min, Math.min(this.stkMax, val)),
		};
	}

	// Backlash

	adjustBacklash(delta: number): void {
		this.playState = {
			...this.playState,
			backlashCurrent: Math.max(CLAMPS.BACKLASH.min, (this.playState.backlashCurrent ?? 0) + delta),
		};
	}

	setBacklash(val: number): void {
		this.playState = {
			...this.playState,
			backlashCurrent: Math.max(CLAMPS.BACKLASH.min, val),
		};
	}

	// Alostasis

	get alostasisPhrases(): string[] {
		return this.playState.alostasisPhrases ?? [];
	}

	get alostasisCurrent(): number {
		return this.playState.alostasisCurrent ?? 0;
	}

	get alostasisOverflow(): number {
		return Math.max(0, this.alostasisCurrent - this.alostasisMax);
	}

	/** Records a failure. The pool may temporarily exceed the maximum until the
	 * transfer animation completes and `convertOverflowToBacklash()` settles it. */
	addAlostasisPhrase(phrase: string): void {
		const trimmed = phrase.trim();
		if (!trimmed) return;

		const phrases = [...(this.playState.alostasisPhrases ?? [])];
		if (phrases.length >= ALOSTASIS_PHRASE_LIMIT) return;
		phrases.push(trimmed);

		this.playState = {
			...this.playState,
			alostasisPhrases: phrases,
			alostasisCurrent: Math.min(DEFENSIVE_MAX, phrases.length),
		};
	}

	spendAlostasis(index: number): void {
		const phrases = [...(this.playState.alostasisPhrases ?? [])];
		if (index < 1 || index > phrases.length) return;
		phrases.splice(index - 1, 1);
		this.playState = {
			...this.playState,
			alostasisPhrases: phrases,
			alostasisCurrent: Math.max(CLAMPS.ALOSTASIS.min, phrases.length),
		};
	}

	/** Moves the overflow (oldest first) to Backlash and returns the amount converted. */
	convertOverflowToBacklash(): number {
		const overflow = this.alostasisOverflow;
		if (overflow <= 0) return 0;

		const phrases = [...(this.playState.alostasisPhrases ?? [])];
		phrases.splice(0, overflow);

		this.playState = {
			...this.playState,
			alostasisPhrases: phrases,
			alostasisCurrent: Math.max(CLAMPS.ALOSTASIS.min, phrases.length),
			backlashCurrent: (this.playState.backlashCurrent ?? 0) + overflow,
		};

		return overflow;
	}

	/** Moves every recorded failure to Backlash and returns the amount converted. */
	convertAllToBacklash(): number {
		const count = this.alostasisPhrases.length;
		if (count <= 0) return 0;

		this.playState = {
			...this.playState,
			alostasisPhrases: [],
			alostasisCurrent: 0,
			backlashCurrent: (this.playState.backlashCurrent ?? 0) + count,
		};

		return count;
	}

	// Resonance / Dissonance

	rollResonance(): void {
		const result = Math.floor(Math.random() * 20) + 1;
		diceOverlay.play({
			dice: [{ sides: 20, target: result }],
			parallel: true,
			onComplete: () => {
				if (result >= 13) {
					this.playState = {
						...this.playState,
						resonanceCount: Math.min(DEFENSIVE_MAX, (this.playState.resonanceCount ?? 0) + 1),
					};
				}
			},
		});
	}

	rollDissonance(): void {
		const result = Math.floor(Math.random() * 20) + 1;
		diceOverlay.play({
			dice: [{ sides: 20, target: result }],
			parallel: true,
			onComplete: () => {
				if (result >= 13) {
					this.playState = {
						...this.playState,
						dissonanceCount: Math.min(DEFENSIVE_MAX, (this.playState.dissonanceCount ?? 0) + 1),
					};
				}
			},
		});
	}

	addResonance(): void {
		this.playState = {
			...this.playState,
			resonanceCount: Math.min(DEFENSIVE_MAX, (this.playState.resonanceCount ?? 0) + 1),
		};
	}

	removeResonance(): void {
		this.playState = {
			...this.playState,
			resonanceCount: Math.max(CLAMPS.BALANCE.min, (this.playState.resonanceCount ?? 0) - 1),
		};
	}

	addDissonance(): void {
		this.playState = {
			...this.playState,
			dissonanceCount: Math.min(DEFENSIVE_MAX, (this.playState.dissonanceCount ?? 0) + 1),
		};
	}

	removeDissonance(): void {
		this.playState = {
			...this.playState,
			dissonanceCount: Math.max(CLAMPS.BALANCE.min, (this.playState.dissonanceCount ?? 0) - 1),
		};
	}

	// Equipment

	toggleEquipmentCarried(index: number): void {
		const carried = new Set(this.playState.equipmentCarried ?? []);
		const key = String(index);
		if (carried.has(key)) carried.delete(key);
		else carried.add(key);
		this.playState = { ...this.playState, equipmentCarried: Array.from(carried) };
	}

	markEquipmentCarried(index: number): void {
		const carried = new Set(this.playState.equipmentCarried ?? []);
		// New item is prepended at index 0; shift existing keys +1.
		const shifted = new Set<string>();
		for (const key of carried) {
			const idx = Number(key);
			if (!Number.isNaN(idx)) shifted.add(String(idx + 1));
			else shifted.add(key);
		}
		shifted.add(String(index));
		this.playState = { ...this.playState, equipmentCarried: Array.from(shifted) };
	}

	unmarkEquipmentCarried(index: number): void {
		const carried = new Set(this.playState.equipmentCarried ?? []);
		const updated = new Set<string>();
		for (const key of carried) {
			const idx = Number(key);
			if (Number.isNaN(idx)) {
				updated.add(key);
				continue;
			}
			if (idx === index) continue;
			if (idx > index) updated.add(String(idx - 1));
			else updated.add(key);
		}
		this.playState = { ...this.playState, equipmentCarried: Array.from(updated) };
	}

	// Notes

	get notesArray(): { id: string; text: string; createdAt: string }[] {
		return Array.isArray(this.playState.notes) ? this.playState.notes : [];
	}

	addNote(text: string): void {
		const trimmed = text.trim();
		if (!trimmed) return;
		this.playState = {
			...this.playState,
			notes: [
				...this.notesArray,
				{
					id: crypto.randomUUID(),
					text: trimmed,
					createdAt: new Date().toISOString(),
				},
			],
		};
	}

	updateNote(id: string, text: string): void {
		const trimmed = text.trim();
		if (!trimmed) return;
		this.playState = {
			...this.playState,
			notes: this.notesArray.map((n) => (n.id === id ? { ...n, text: trimmed } : n)),
		};
	}

	deleteNote(id: string): void {
		this.playState = {
			...this.playState,
			notes: this.notesArray.filter((n) => n.id !== id),
		};
	}

	// Memories

	isMemoryLost(index: number): boolean {
		return (this.playState.lostMemoryIndices ?? []).includes(index);
	}

	loseMemory(index: number): void {
		if (this.isMemoryLost(index)) return;
		const lost = [...(this.playState.lostMemoryIndices ?? []), index];
		this.playState = { ...this.playState, lostMemoryIndices: lost };
	}

	get filledMemoriesCount(): number {
		return (this.build.memories ?? []).filter(
			(m, i) => typeof m === 'string' && m.trim().length > 0 && !this.isMemoryLost(i)
		).length;
	}

	updateMemory(index: number, text: string): void {
		const trimmed = text.trim();
		const memories = [...(this.build.memories ?? [])];
		memories[index] = trimmed;
		this.build.memories = memories;
		this.#onSave(this.build);
	}
}
