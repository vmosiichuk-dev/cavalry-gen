import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

type Library = typeof import('./spectreLibrary.svelte.js')['spectreLibrary'];

const makeBuild = (overrides: Partial<SpectreBuild> = {}): SpectreBuild => ({
	previewId: 'preview-1',
	playerName: 'A',
	...overrides,
});

/** LocalStorage reads the global at call time, so each test gets a fresh map. */
const stubStorage = () => {
	const data = new Map<string, string>();
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => data.get(key) ?? '[]',
		setItem: (key: string, value: string) => data.set(key, value),
		removeItem: (key: string) => data.delete(key),
		clear: () => data.clear(),
		key: () => null,
		get length() {
			return data.size;
		},
	});
};

let library: Library;

beforeAll(async () => {
	stubStorage();
	({ spectreLibrary: library } = await import('./spectreLibrary.svelte.js'));
});

beforeEach(() => stubStorage());

afterAll(() => vi.unstubAllGlobals());

describe('SpectreLibraryStore.save', () => {
	it('creates a single record for a build without savedSpectreId', async () => {
		const saved = await library.save(makeBuild({ playerName: 'A' }));

		expect(library.all).toHaveLength(1);
		expect(library.get(saved.id)?.build.playerName).toBe('A');
	});

	it('updates the existing record instead of appending a duplicate id', async () => {
		const first = await library.create(makeBuild());
		const edited = makeBuild({ savedSpectreId: first.id, playerName: 'B' });
		const saved = await library.save(edited);

		expect(saved.id).toBe(first.id);
		expect(library.all).toHaveLength(1);
		expect(library.get(first.id)?.build.playerName).toBe('B');
	});

	it('does not leave get(id) pointing at a stale first entry after an edit', async () => {
		const first = await library.create(makeBuild({ playerName: 'A' }));
		// loadFromLibrary preserves previewId === the saved id on an edit page.
		const edited = makeBuild({
			previewId: first.id,
			savedSpectreId: first.id,
			playerName: 'B',
		});
		await library.save(edited);

		expect(library.all.filter((s) => s.id === first.id)).toHaveLength(1);
		expect(library.get(first.id)?.build.playerName).toBe('B');
	});

	it('serialises concurrent saves so the last value wins without duplicates', async () => {
		const first = await library.create(makeBuild());
		await Promise.all([
			library.save(makeBuild({ savedSpectreId: first.id, playerName: 'B' })),
			library.save(makeBuild({ savedSpectreId: first.id, playerName: 'C' })),
		]);

		expect(library.all).toHaveLength(1);
		expect(library.get(first.id)?.build.playerName).toBe('C');
	});
});

describe('SpectreLibraryStore.create', () => {
	it('never reuses an id that is already in the library', async () => {
		const first = await library.create(makeBuild());
		const copy = await library.create(makeBuild({ savedSpectreId: first.id, playerName: 'C' }));

		expect(copy.id).not.toBe(first.id);
		expect(library.all).toHaveLength(2);
		expect(library.get(first.id)?.build.playerName).toBe('A');
		expect(library.get(copy.id)?.build.playerName).toBe('C');
	});
});
