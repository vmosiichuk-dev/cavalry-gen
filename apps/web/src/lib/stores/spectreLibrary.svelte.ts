import type { SavedSpectre, SpectreBuild } from '@cavalry-gen/shared-types';
import { prepareBuildForSave } from '$lib/services/portraitStorage.js';
import { LocalStorage } from '$lib/utils/localStorage.svelte.js';
import { resolveSpectreName } from '$lib/utils/resolveName.js';

class SpectreLibraryStore {
	#storage = new LocalStorage<SavedSpectre[]>('cavalry-gen:spectre-library', []);
	/**
	 * Serialises all writes. `prepareBuildForSave` is async (portrait upload in
	 * the MVP), so without a queue two rapid tracker clicks could resolve out of
	 * order and persist a stale build over a newer one.
	 */
	#writeQueue: Promise<void> = Promise.resolve();

	#serialize<T>(task: () => Promise<T> | T): Promise<T> {
		const result = this.#writeQueue.then(task);
		// Keep the chain alive even if a task rejects; callers still see the error.
		this.#writeQueue = result.then(
			() => undefined,
			() => undefined
		);
		return result;
	}

	/**
	 * Creates a brand new entry. Never reuses an id that is already in the
	 * library: `get()` uses `find()`, so a duplicate id would keep returning the
	 * stale first entry and make `hasUnsavedChanges()` true forever.
	 */
	async #createEntry(build: SpectreBuild): Promise<SavedSpectre> {
		let id = build.previewId ?? crypto.randomUUID();
		if (this.exists(id)) id = crypto.randomUUID();

		const prepared = await prepareBuildForSave({ ...build, savedSpectreId: id });
		const now = new Date().toISOString();
		const name = resolveSpectreName(prepared);
		const spectre: SavedSpectre = { id, createdAt: now, updatedAt: now, name, build: prepared };
		this.#storage.current = [...this.#storage.current, spectre];
		return spectre;
	}

	async #updateEntry(id: string, build: SpectreBuild): Promise<SavedSpectre | undefined> {
		const previous = this.get(id)?.build;
		const prepared = await prepareBuildForSave(build, previous);
		this.#storage.current = this.#storage.current.map((s: SavedSpectre) =>
			s.id === id ? { ...s, build: prepared, updatedAt: new Date().toISOString() } : s
		);
		return this.get(id);
	}

	async create(build: SpectreBuild): Promise<SavedSpectre> {
		return this.#serialize(() => this.#createEntry(build));
	}

	/**
	 * Single entry point for saving a build: updates the existing library record
	 * when `build.savedSpectreId` points at one, otherwise creates a new record.
	 * Every save path must go through here — choosing create/update at the call
	 * site is what produced duplicate ids when editing a saved spectre.
	 */
	save(build: SpectreBuild): Promise<SavedSpectre> {
		return this.#serialize(async () => {
			const id = build.savedSpectreId;
			if (id && this.get(id)) {
				const updated = await this.#updateEntry(id, build);
				if (updated) return updated;
			}
			return this.#createEntry(build);
		});
	}

	exists(id: string): boolean {
		return this.#storage.current.some((s: SavedSpectre) => s.id === id);
	}

	async update(id: string, build: SpectreBuild): Promise<void> {
		await this.#serialize(() => this.#updateEntry(id, build));
	}

	delete(id: string): void {
		this.#storage.current = this.#storage.current.filter((s: SavedSpectre) => s.id !== id);
	}

	get(id: string): SavedSpectre | undefined {
		return this.#storage.current.find((s: SavedSpectre) => s.id === id);
	}

	get all(): SavedSpectre[] {
		return this.#storage.current;
	}
}

export const spectreLibrary = new SpectreLibraryStore();
