import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { flushSync } from 'svelte';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { decodeBuild, encodeBuild } from '$lib/utils/urlState.js';

// Vitest resolves `$app/env` to the SSR stub (`browser === false`), which makes
// restore() an early no-op. Force the browser branch so the real logic runs.
vi.mock('$app/env', () => ({
	browser: true,
	dev: false,
	building: false,
	version: 'test',
}));

const STORAGE_KEY = 'cavalry-gen:spectre-build';
const LIBRARY_KEY = 'cavalry-gen:spectre-library';

type StoreModule = typeof import('./spectreStore.svelte.js');
let spectre: StoreModule['spectre'];
let getInitialBuild: StoreModule['getInitialBuild'];

const stats = (r: [number, number, number]) => ({ rolls: r, total: 0 });

/** The recipient's own working build, including localStorage-only personal data. */
const RECIPIENT_BUILD = {
	step: 3,
	stats: {
		som: stats([3, 3, 3]),
		mot: stats([4, 4, 4]),
		koh: stats([2, 2, 2]),
		tsil: stats([5, 5, 5]),
	},
	formation: 'vykuvanyi',
	gender: 'female',
	memories: ['my own memory'],
	playState: { alostasisCurrent: 9 },
	customPortrait: 'data:image/png;base64,AAAA',
	customPortraitStorageId: 'storage-id-1',
	savedSpectreId: 'recipient-library-id',
	previewId: 'recipient-preview-id',
	maxVisitedStep: 3,
} as unknown as SpectreBuild;

/** A different, complete build that was shared via "Copy URL" (lands on step 7). */
const SHARED_BUILD = {
	step: 7,
	stats: {
		som: stats([1, 2, 6]),
		mot: stats([6, 5, 4]),
		koh: stats([2, 3, 4]),
		tsil: stats([5, 6, 1]),
	},
	formation: 'spadkoemets',
	gender: 'male',
	nameOverride: 'Оріон',
} as unknown as SpectreBuild;

let data: Map<string, string>;
let setItem: ReturnType<typeof vi.fn>;

/** LocalStorage reads the global at call time, so each test gets a fresh map. */
const stubStorage = (localBuild?: SpectreBuild) => {
	data = new Map();
	if (localBuild) data.set(STORAGE_KEY, JSON.stringify(localBuild));
	data.set(LIBRARY_KEY, '[]');
	setItem = vi.fn((key: string, value: string) => {
		data.set(key, value);
	});
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => data.get(key) ?? null,
		setItem,
		removeItem: (key: string) => data.delete(key),
		clear: () => data.clear(),
		key: () => null,
		get length() {
			return data.size;
		},
	});
};

const setUrl = (search: string) => {
	vi.stubGlobal('window', {
		location: { search, href: `https://example.test/spectres/generator${search}` },
		addEventListener: () => {},
		removeEventListener: () => {},
	});
};

/** Settle any client-side effects deterministically (a no-op under SSR build). */
const restoreWith = (search: string) => {
	setUrl(search);
	spectre.restore();
	flushSync(() => {});
};

beforeAll(async () => {
	stubStorage();
	setUrl('');
	({ spectre, getInitialBuild } = await import('./spectreStore.svelte.js'));
});

beforeEach(() => {
	stubStorage(RECIPIENT_BUILD);
	setUrl('');
});

afterAll(() => vi.unstubAllGlobals());

describe('spectreStore.restore — own refresh vs. shared link', () => {
	it("preserves the user's personal data when the URL merely mirrors the working build (own refresh)", () => {
		// A normal refresh always carries step + mechanical params via the
		// generator's encodeBuild effect. It must NOT be mistaken for a share.
		const url = `?${encodeBuild(RECIPIENT_BUILD).toString()}`;
		restoreWith(url);

		expect(spectre.isShared).toBe(false);
		expect(spectre.build.step).toBe(RECIPIENT_BUILD.step);
		expect(spectre.build.formation).toBe(RECIPIENT_BUILD.formation);
		expect(spectre.build.memories).toEqual(RECIPIENT_BUILD.memories);
		expect(spectre.build.playState).toEqual(RECIPIENT_BUILD.playState);
		expect(spectre.build.customPortrait).toBe('data:image/png;base64,AAAA');
		expect(spectre.build.customPortraitStorageId).toBe('storage-id-1');
		expect(spectre.build.savedSpectreId).toBe('recipient-library-id');
		expect(spectre.build.previewId).toBe('recipient-preview-id');
		expect(spectre.build.maxVisitedStep).toBe(3);
	});

	it('keeps the working build when the URL has no build params', () => {
		restoreWith('');

		expect(spectre.isShared).toBe(false);
		expect(spectre.build.savedSpectreId).toBe('recipient-library-id');
		expect(spectre.build.memories).toEqual(RECIPIENT_BUILD.memories);
	});

	it('ignores a URL with only non-build params (e.g. a failed edit link)', () => {
		restoreWith('?editId=does-not-exist');

		expect(spectre.isShared).toBe(false);
		expect(spectre.build.previewId).toBe('recipient-preview-id');
		expect(spectre.build.memories).toEqual(RECIPIENT_BUILD.memories);
	});

	it('restores a genuinely shared link as a clean mechanical-only preview', () => {
		const search = encodeBuild(SHARED_BUILD).toString();
		restoreWith(`?${search}`);

		const decoded = decodeBuild(new URLSearchParams(search));
		expect(spectre.isShared).toBe(true);

		// Mechanical / identity fields come from the URL.
		expect(spectre.build.step).toBe(decoded.step);
		expect(spectre.build.formation).toBe(decoded.formation);
		expect(spectre.build.gender).toBe(decoded.gender);
		expect(spectre.build.nameOverride).toBe('Оріон');
		expect(spectre.build.stats).toEqual(decoded.stats);

		// Personal / localStorage-only fields are NOT inherited from the recipient.
		expect(spectre.build.memories).toBeUndefined();
		expect(spectre.build.playState).toBeUndefined();
		expect(spectre.build.customPortrait).toBeUndefined();
		expect(spectre.build.customPortraitStorageId).toBeUndefined();
		expect(spectre.build.savedSpectreId).toBeUndefined();
		expect(spectre.build.maxVisitedStep).toBeUndefined();

		// A fresh previewId is allocated, never the recipient's.
		expect(spectre.build.previewId).toBeDefined();
		expect(spectre.build.previewId).not.toBe('recipient-preview-id');
	});

	it("never overwrites the recipient's working build in localStorage for a shared link", () => {
		restoreWith(`?${encodeBuild(SHARED_BUILD).toString()}`);

		expect(spectre.isShared).toBe(true);
		// The autosave effect is gated, so restore() left the working build intact.
		expect(JSON.parse(data.get(STORAGE_KEY) as string)).toEqual(RECIPIENT_BUILD);
		// No writes to the working-build key happened at all.
		expect(setItem.mock.calls.filter(([key]) => key === STORAGE_KEY)).toHaveLength(0);
	});

	it('treats a shared link as a clean build for a fresh recipient (default working build)', () => {
		stubStorage(getInitialBuild());
		restoreWith(`?${encodeBuild(SHARED_BUILD).toString()}`);

		expect(spectre.isShared).toBe(true);
		expect(spectre.build.formation).toBe('spadkoemets');
		expect(spectre.build.memories).toBeUndefined();
	});

	it('treats a shared link as a clean build when the working build is absent', () => {
		stubStorage(); // no STORAGE_KEY at all
		restoreWith(`?${encodeBuild(SHARED_BUILD).toString()}`);

		expect(spectre.isShared).toBe(true);
		expect(spectre.build.formation).toBe('spadkoemets');
		expect(spectre.build.memories).toBeUndefined();
	});
});
