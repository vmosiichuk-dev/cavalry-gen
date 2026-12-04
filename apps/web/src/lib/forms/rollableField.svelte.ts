import type { Source } from '@cavalry-gen/shared-types';
import { SOURCE } from '@cavalry-gen/shared-types';

export type RollableStore<RollT> =
	| { source: typeof SOURCE.ROLL; value: RollT }
	| { source: typeof SOURCE.PICK; value: number }
	| undefined;

export type RollableFieldConfig<RollT> = {
	getStore: () => RollableStore<RollT>;
	setStore: (value: RollableStore<RollT>) => void;
	roll: () => void;
	isValidRoll: (value: RollT) => boolean;
	pickCount: () => number;
};

export class RollableField<RollT> {
	mode = $state<Source>(SOURCE.ROLL);
	rollValue = $state<RollT | null>(null);
	pickValue = $state<number | null>(null);
	revealed = $state(true);

	#getStore: () => RollableStore<RollT>;
	#setStore: (value: RollableStore<RollT>) => void;
	#roll: () => void;
	#isValidRoll: (value: RollT) => boolean;
	#pickCount: () => number;

	constructor(config: RollableFieldConfig<RollT>) {
		this.#getStore = config.getStore;
		this.#setStore = config.setStore;
		this.#roll = config.roll;
		this.#isValidRoll = config.isValidRoll;
		this.#pickCount = config.pickCount;

		const store = config.getStore();

		this.mode = store?.source ?? SOURCE.ROLL;
		this.rollValue = store?.source === SOURCE.ROLL ? store.value : null;
		this.pickValue = store?.source === SOURCE.PICK ? store.value : null;

		$effect(() => {
			const current = this.#getStore();
			if (current?.source) this.mode = current.source;
		});

		$effect(() => {
			const current = this.#getStore();

			if (current?.source === SOURCE.ROLL) {
				this.rollValue = current.value;
			} else if (current?.source === SOURCE.PICK) {
				this.pickValue = current.value;
			}
		});
	}

	get value(): RollT | number | null {
		return this.#getStore()?.value ?? null;
	}

	roll() {
		this.#roll();
	}

	setRolling(rolling: boolean) {
		if (rolling) this.revealed = false;
	}

	dismiss() {
		this.revealed = true;
	}

	setMode(next: Source) {
		this.mode = next;

		if (next === SOURCE.ROLL) {
			if (this.rollValue !== null) {
				this.#setStore({ source: SOURCE.ROLL, value: this.rollValue });
			} else {
				this.#setStore(undefined);
			}
		} else if (this.pickValue !== null) {
			this.#setStore({ source: SOURCE.PICK, value: this.pickValue });
		} else {
			this.#setStore(undefined);
		}
	}

	overrideRoll(value: RollT) {
		if (!this.#isValidRoll(value)) return;
		this.#setStore({ source: SOURCE.ROLL, value });
	}

	selectPick(index: number) {
		if (!Number.isInteger(index) || index < 0 || index >= this.#pickCount()) return;
		this.#setStore({ source: SOURCE.PICK, value: index });
	}

	clearPick() {
		this.pickValue = null;
		if (this.mode === SOURCE.PICK) this.#setStore(undefined);
	}

	clear() {
		this.rollValue = null;
		this.pickValue = null;
		this.#setStore(undefined);
	}
}
