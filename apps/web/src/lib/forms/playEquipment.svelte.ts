import type { MainEquipmentType, Source, SpectreBuild } from '@cavalry-gen/shared-types';
import { EQUIPMENT_TABLES, MAX_EQUIPMENT_ROLLS, SOURCE } from '@cavalry-gen/shared-types';
import { diceOverlay } from '$lib/stores/diceOverlay.svelte.js';
import { rollMode } from '$lib/stores/rollMode.svelte.js';
import { rollD6, rollD66 } from '$lib/utils/dice.js';
import { lookupDiceRoll } from '$lib/utils/tables.js';

const DICE_SIDES = {
	gear: 66,
	default: 6,
} as const;

type TypeState = {
	mode: Source;
	lastRoll: number | null;
	lastPickLabel: string | null;
	input: string;
};

const DEFAULT_TYPE_STATE: TypeState = {
	mode: SOURCE.ROLL,
	lastRoll: null,
	lastPickLabel: null,
	input: '',
};

export class PlayEquipmentForm {
	#getBuild: () => SpectreBuild;
	#onChange: (build: SpectreBuild) => void;
	#onItemAdded?: (index: number) => void;
	#onItemRemoved?: (index: number) => void;

	activeType = $state<MainEquipmentType>('armor');

	armorState = $state<TypeState>({ ...DEFAULT_TYPE_STATE });
	weaponsState = $state<TypeState>({ ...DEFAULT_TYPE_STATE });
	gearState = $state<TypeState>({ ...DEFAULT_TYPE_STATE });

	isRolling = $state(false);

	constructor(
		getBuild: () => SpectreBuild,
		onChange: (build: SpectreBuild) => void,
		callbacks?: {
			onItemAdded?: (index: number) => void;
			onItemRemoved?: (index: number) => void;
		}
	) {
		this.#getBuild = getBuild;
		this.#onChange = onChange;
		this.#onItemAdded = callbacks?.onItemAdded;
		this.#onItemRemoved = callbacks?.onItemRemoved;
	}

	get build(): SpectreBuild {
		return this.#getBuild();
	}

	get rollsRemaining(): number {
		return MAX_EQUIPMENT_ROLLS - (this.build.equipment?.length ?? 0);
	}

	get currentState(): TypeState {
		switch (this.activeType) {
			case 'armor':
				return this.armorState;
			case 'weapons':
				return this.weaponsState;
			case 'gear':
				return this.gearState;
			default:
				return this.armorState;
		}
	}

	get pickOptions(): Array<{ value: string; label: string }> {
		const table = EQUIPMENT_TABLES[this.activeType];
		return table.map((entry, i) => ({
			value: String(i),
			label: `${entry.name} (${entry.slots ?? 0} СЛ)`,
		}));
	}

	setActiveType(type: MainEquipmentType) {
		this.activeType = type;
		this.currentState.lastRoll = null;
		this.currentState.input = '';
	}

	setMode(mode: Source) {
		this.currentState.mode = mode;
		this.currentState.lastRoll = null;
		this.currentState.lastPickLabel = null;
		this.currentState.input = '';
	}

	isPhysicalInputValid(): boolean {
		const input = this.currentState.input.trim();
		if (!input) return false;

		if (this.activeType === 'gear') {
			const num = Number(input);
			if (input.length !== 2) return false;
			const tens = Math.floor(num / 10);
			const ones = num % 10;
			return tens >= 1 && tens <= 6 && ones >= 1 && ones <= 6;
		}

		const num = Number(input);
		return num >= 1 && num <= 6;
	}

	roll() {
		if (this.rollsRemaining <= 0) return;
		if (this.isRolling) return;
		if (rollMode.mode !== 'digital') return;

		const roll = this.activeType === 'gear' ? rollD66() : rollD6();
		const sides = this.activeType === 'gear' ? DICE_SIDES.gear : DICE_SIDES.default;

		this.isRolling = true;

		diceOverlay.play({
			dice: [{ sides, target: roll }],
			parallel: this.activeType === 'gear',
			onDismiss: () => {
				this.addRoll(roll);
				this.currentState.lastRoll = roll;
				this.currentState.lastPickLabel = null;
				this.isRolling = false;
			},
		});
	}

	private addRoll(roll: number) {
		if (this.rollsRemaining <= 0) return;

		const entry = lookupDiceRoll(
			EQUIPMENT_TABLES[this.activeType] as Array<{ value: number }>,
			roll
		) as { name: string; slots: number } | null;

		const slots = entry?.slots ?? 1;
		const name = entry?.name;

		const build = this.build;
		const current = build.equipment ?? [];
		build.equipment = [
			{ source: 'roll' as const, table: this.activeType, roll, name, slots },
			...current,
		];
		this.#onChange(build);
		this.#onItemAdded?.(0);
	}

	confirmPhysical() {
		if (!this.isPhysicalInputValid()) return;

		const input = this.currentState.input.trim();
		const num = Number(input);

		this.addPhysical(num);
		this.currentState.input = '';
		this.currentState.lastRoll = num;
		this.currentState.lastPickLabel = null;
	}

	private addPhysical(roll: number) {
		if (this.rollsRemaining <= 0) return;

		const entry = lookupDiceRoll(
			EQUIPMENT_TABLES[this.activeType] as Array<{ value: number }>,
			roll
		) as { name: string; slots: number } | null;

		const slots = entry?.slots ?? 1;
		const name = entry?.name;

		const build = this.build;
		const current = build.equipment ?? [];
		build.equipment = [
			{ source: 'physical' as const, table: this.activeType, roll, name, slots },
			...current,
		];
		this.#onChange(build);
		this.#onItemAdded?.(0);
	}

	pick(entryIndex: number) {
		if (this.rollsRemaining <= 0) return;

		const entry = EQUIPMENT_TABLES[this.activeType]?.[entryIndex];
		if (!entry) return;

		const slots = 'slots' in entry ? (entry.slots ?? 1) : 1;

		const build = this.build;
		const current = build.equipment ?? [];
		build.equipment = [
			{ source: 'chosen' as const, table: this.activeType, name: entry.name, slots },
			...current,
		];
		this.#onChange(build);
		this.#onItemAdded?.(0);

		this.currentState.lastPickLabel = `${entry.name} (${slots} СЛ)`;
		this.currentState.lastRoll = null;
	}

	remove(index: number) {
		const build = this.build;
		const current = build.equipment ?? [];
		build.equipment = current.filter((_, i) => i !== index);
		this.#onChange(build);
		this.#onItemRemoved?.(index);
	}
}
