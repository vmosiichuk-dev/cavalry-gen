import { LocalStorage } from '$lib/utils/localStorage.svelte.js';

const STORAGE_KEY = 'cavalry-gen:roll-mode';

export type RollMode = 'digital' | 'physical';

class RollModeStore {
	#storage = new LocalStorage<RollMode>(STORAGE_KEY, 'digital');
	#mode = $state<RollMode>('digital');

	get mode(): RollMode {
		return this.#mode;
	}

	set(value: RollMode) {
		this.#mode = value;
		this.#storage.current = value;
	}

	toggle() {
		this.set(this.#mode === 'digital' ? 'physical' : 'digital');
	}

	hydrate() {
		try {
			const stored = this.#storage.current;
			if (stored === 'digital' || stored === 'physical') {
				this.#mode = stored;
			}
		} catch {
			// Legacy pre-JSON value in storage; rewrite in the current format
			this.#storage.current = 'digital';
		}
	}
}

export const rollMode = new RollModeStore();
