import type {
	MainEquipmentType,
	SpectreBuild,
	SpectreState,
	StatKey,
} from '@cavalry-gen/shared-types';
import { EQUIPMENT_TABLES, MAX_EQUIPMENT_ROLLS, STATS } from '@cavalry-gen/shared-types';
import { browser } from '$app/env';
import { getVisiblePortraits, NO_PORTRAIT_PATH } from '$lib/constants/spectre.js';
import { spectreLibrary } from '$lib/stores/spectreLibrary.svelte.js';
import { computeOverload, getCapacity, isStrizhBorn } from '$lib/utils/buildEntries.js';
import {
	computeStatBonus,
	roll2d6,
	roll3d6,
	rollD3,
	rollD6,
	rollD20,
	rollD66,
} from '$lib/utils/dice.js';
import { LocalStorage } from '$lib/utils/localStorage.svelte.js';
import { lookupDiceRoll } from '$lib/utils/tables.js';
import { decodeBuild, encodeBuild } from '$lib/utils/urlState.js';

const STORAGE_KEY = 'cavalry-gen:spectre-build';
const BASELINE_SLOTS = EQUIPMENT_TABLES.baseline.reduce((sum, item) => sum + item.slots, 0);

export const getInitialStat = () => ({
	rolls: [0, 0, 0] as [number, number, number],
	total: 0,
});

export const getInitialStats = (): NonNullable<SpectreBuild['stats']> => ({
	[STATS.SOM.key]: getInitialStat(),
	[STATS.MOT.key]: getInitialStat(),
	[STATS.KOH.key]: getInitialStat(),
	[STATS.TSIL.key]: getInitialStat(),
});

export const getInitialBuild = (): SpectreBuild => ({
	stats: getInitialStats(),
	gender: 'male',
	previewId: crypto.randomUUID(),
});

class SpectreStore implements SpectreState {
	#storage: LocalStorage<SpectreBuild>;
	#ready = false;
	/**
	 * True while the current build is a preview of a shared link. Gates the
	 * working-build autosave so opening someone else's link never overwrites the
	 * recipient's own in-progress build in localStorage.
	 */
	#shared = false;
	build = $state<SpectreBuild>(getInitialBuild());

	stk = $derived(this.build.stats?.som ? 6 + this.build.stats.som.total : undefined);
	mob = $derived(this.build.stats?.mot ? 13 + this.build.stats.mot.total : undefined);
	alostasisMax = $derived(this.build.stats?.tsil ? this.build.stats.tsil.total + 1 : undefined);

	capacity = $derived.by(() => {
		const som = this.build.stats?.som?.total ?? 0;

		return getCapacity(som);
	});

	equipmentSlots = $derived(
		(this.build.equipment ?? []).reduce((sum, item) => {
			return sum + (item.slots ?? 1);
		}, 0)
	);

	totalSlots = $derived(BASELINE_SLOTS + this.equipmentSlots);

	overcapacity = $derived(this.totalSlots > this.capacity);
	overload = $derived(computeOverload(this.totalSlots - this.capacity));
	mobPenalty = $derived(this.overload);

	get snapshot(): SpectreBuild {
		return $state.snapshot(this.build);
	}

	/** Whether the current build is a read-only preview of a shared link. */
	get isShared(): boolean {
		return this.#shared;
	}

	constructor() {
		this.#storage = new LocalStorage(STORAGE_KEY, getInitialBuild());

		if (!browser) return;

		$effect.root(() => {
			$effect(() => {
				// A shared preview lives in the URL only — do not write it back to
				// the recipient's working build (localStorage) until they explicitly
				// take ownership (see restore()/reset()/loadFromLibrary()/saves).
				if (this.#ready && !this.#shared) {
					this.#storage.current = this.snapshot;
				}
			});
		});
	}

	/**
	 * Restore the working build after navigation.
	 *
	 * The URL codec carries the MECHANICAL build only — memories, playState,
	 * custom portraits and library/session ids are localStorage-only by design.
	 * The generator's `$effect` reflects the current build into the URL on every
	 * change, so a normal refresh ALSO has `step` and all mechanical params in
	 * the URL. Treating "URL has a build" as "someone shared a link" would
	 * therefore discard the user's own personal fields on every reload.
	 *
	 * Detection: the URL merely mirrors the working build (own refresh) when its
	 * params are exactly what `encodeBuild(localBuild)` produces. Otherwise the
	 * URL describes a different build, i.e. a genuinely shared link (or a fresh
	 * recipient with no local build). Shared links are restored as a clean
	 * preview containing ONLY URL-decoded fields + safe defaults: personal
	 * fields stay empty and the autosave effect is gated, so the recipient's own
	 * working build in localStorage is never silently overwritten.
	 */
	restore() {
		if (!browser) return;

		const stored = this.#storage.current;
		if (stored) {
			const rawStored = JSON.parse(JSON.stringify(stored));
			this.build = { ...getInitialBuild(), ...rawStored };
		} else {
			// No working build (e.g. storage was cleared). Start from safe
			// defaults so the comparison below cannot see a stale in-memory build.
			this.build = getInitialBuild();
		}
		if (!this.build.previewId) {
			this.build.previewId = crypto.randomUUID();
		}

		const params = new URLSearchParams(window.location.search);
		const decoded = decodeBuild(params);

		const hasUrlBuild = Object.keys(decoded).length > 0;
		const urlMirrorsLocal = params.toString() === encodeBuild(this.build).toString();
		const isShared = hasUrlBuild && !urlMirrorsLocal;

		// Set the flag before mutating `build` so the autosave effect (which runs
		// on that build change) is already gated for shared previews.
		this.#shared = isShared;

		if (isShared) {
			// Clean shared build: only URL-decoded mechanical fields + the safe
			// defaults from getInitialBuild(). Personal/localStorage-only fields
			// (memories, playState, customPortrait*, savedSpectreId, previewId,
			// maxVisitedStep) are deliberately NOT inherited from the recipient.
			this.build = { ...getInitialBuild(), ...decoded };
			// Deliberately no write to this.#storage: the recipient's working
			// build must stay intact (see #shared / the gated autosave effect).
		} else {
			// Own refresh / fresh visit / URL with no build params: keep the
			// existing behavior — local data wins, URL fields are overlaid.
			this.build = { ...this.build, ...decoded };
		}

		this.#ready = true;
	}

	save() {
		if (!browser) return;
		// An explicit save takes ownership of the build (ends any shared preview).
		this.#shared = false;
		this.#storage.current = this.snapshot;
	}

	reset() {
		if (!browser) return;
		// "New Spectre" explicitly replaces the working build, so the preview
		// flag is cleared and normal autosave resumes.
		this.#shared = false;
		this.build = getInitialBuild();
		this.set.step(1);
		this.#storage.current = this.snapshot;
	}

	loadFromLibrary(id: string): boolean {
		if (!browser) return false;
		const saved = spectreLibrary.get(id);
		if (!saved) return false;
		// Opening one's own library record is an explicit working-build replace.
		this.#shared = false;
		this.build = { ...getInitialBuild(), ...saved.build };
		this.set.savedSpectreId(id);
		this.#ready = true;
		this.#storage.current = this.snapshot;
		return true;
	}

	isStepValid(step: number): boolean {
		switch (step) {
			case 1:
				return (
					!!this.build.stats &&
					Object.values(STATS).every(({ key }) => (this.build.stats?.[key]?.total ?? 0) > 0)
				);
			case 2:
				return this.build.formation !== undefined && this.build.path !== undefined;
			case 3:
				return (
					this.build.culture !== undefined &&
					this.build.profession !== undefined &&
					(!isStrizhBorn(this.build) || this.build.genoline !== undefined)
				);
			case 4:
				return (this.build.equipment?.length ?? 0) > 0;
			case 5:
				return (
					this.build.gender !== undefined &&
					(this.build.spectreName !== undefined ||
						(this.build.nameOverride?.trim()?.length ?? 0) > 0)
				);
			case 6:
				return true;
			case 7:
				return true;
			default:
				return false;
		}
	}

	roll = {
		d3: (key: 'path', digital = true, override?: number) => {
			const roll = override ?? (digital ? rollD3() : undefined);
			if (roll === undefined) return;
			this.build[key] = { source: 'roll', value: roll };
		},
		d6: (key: 'profession' | 'genoline', digital = true, override?: number) => {
			const roll = override ?? (digital ? rollD6() : undefined);
			if (roll === undefined) return;
			this.build[key] = { source: 'roll', value: roll };
		},
		d6x2: (key: 'culture', digital = true, override?: [number, number]) => {
			const rolls = override ?? (digital ? roll2d6() : undefined);
			if (!rolls) return;
			this.build[key] = { source: 'roll', value: rolls };
		},
		d6x3: (stat: StatKey, digital = true, override?: [number, number, number]) => {
			const rolls = override ?? (digital ? roll3d6() : undefined);
			if (!rolls || !this.build.stats) return;

			const total = computeStatBonus(rolls);

			this.build.stats[stat] = { rolls, total };
		},
		d20: (key: 'appearance' | 'talisman', digital = true, override?: number) => {
			const roll = override ?? (digital ? rollD20() : undefined);
			if (roll === undefined) return;
			this.build[key] = { source: 'roll', value: roll };
		},
		d66: (key: 'spectreName' | 'squireName', digital = true, override?: number) => {
			const roll = override ?? (digital ? rollD66() : undefined);
			if (roll === undefined) return;
			this.build[key] = { source: 'roll', value: roll };
		},
	};

	set = {
		step: (step: number) => {
			this.build.step = step;
			const lastVisitedStep = this.build.maxVisitedStep ?? 1;
			if (step > lastVisitedStep) this.build.maxVisitedStep = step;
		},
		formation: (value: SpectreBuild['formation']) => {
			this.build.formation = value;
		},
		path: (value: number) => {
			this.build.path = { source: 'pick', value };
		},
		culture: (value: number) => {
			this.build.culture = { source: 'pick', value };
		},
		profession: (value: number) => {
			this.build.profession = { source: 'pick', value };
		},
		genoline: (value: number) => {
			this.build.genoline = { source: 'pick', value };
		},
		spectreName: (value: number) => {
			this.build.spectreName = { source: 'pick', value };
		},
		nameOverride: (value: string) => {
			this.build.nameOverride = value;
		},
		squireName: (value: SpectreBuild['squireName']) => {
			this.build.squireName = value;
		},
		squireNameOverride: (value: string) => {
			this.build.squireNameOverride = value;
		},
		squireGender: (value: SpectreBuild['squireGender']) => {
			this.build.squireGender = value;
		},
		playerName: (value: string) => {
			this.build.playerName = value;
		},
		gender: (value: SpectreBuild['gender']) => {
			const previous = this.build.gender;
			this.build.gender = value;

			if (previous === value) return;

			const portrait = this.build.portrait;
			if (!portrait || portrait === NO_PORTRAIT_PATH || portrait.startsWith('data:')) return;

			const visible = getVisiblePortraits(value);
			if (!visible.includes(portrait)) {
				this.build.portrait = '';
			}
		},
		portrait: (value: string) => {
			this.build.portrait = value;
		},
		customPortrait: (value: string | undefined) => {
			this.build.customPortrait = value;
		},
		customPortraitStorageId: (value: string | undefined) => {
			this.build.customPortraitStorageId = value;
		},
		appearance: (value: number) => {
			this.build.appearance = { source: 'pick', value };
		},
		talisman: (value: number) => {
			this.build.talisman = { source: 'pick', value };
		},
		savedSpectreId: (value: string) => {
			this.build.savedSpectreId = value;
			// Every explicit "Save to library / Save as copy / go to play" path
			// ends by calling this setter. Saving a shared preview is the explicit
			// (non-silent) act of adopting it: stop gating autosave so the build
			// becomes the recipient's working build.
			this.#shared = false;
		},
		memory: (index: number, text: string) => {
			const current = this.build.memories ?? [];
			const updated = [...current];
			updated[index] = text;
			this.build.memories = updated;
		},
	};

	equipment = {
		roll: (table: MainEquipmentType, digital = true, override?: number) => {
			const current = this.build.equipment ?? [];
			if (current.length >= MAX_EQUIPMENT_ROLLS) return;

			let roll = override;

			if (roll === undefined && digital) {
				if (table === 'gear') roll = rollD66();
				else roll = rollD6();
			}

			if (roll === undefined) return;

			const entry = lookupDiceRoll(EQUIPMENT_TABLES[table] as Array<{ value: number }>, roll) as {
				name: string;
				slots: number;
			} | null;

			const slots = entry?.slots ?? 1;
			const name = entry?.name;

			this.build.equipment = [
				{ source: digital ? ('roll' as const) : ('physical' as const), table, roll, name, slots },
				...current,
			];
		},
		choose: (table: MainEquipmentType, name: string, slots: number) => {
			const current = this.build.equipment ?? [];
			if (current.length >= MAX_EQUIPMENT_ROLLS) return;
			this.build.equipment = [{ source: 'chosen' as const, table, name, slots }, ...current];
		},
		remove: (index: number) => {
			const current = this.build.equipment ?? [];
			this.build.equipment = current.filter((_, i) => i !== index);
		},
	};
}

export const spectre = new SpectreStore();
