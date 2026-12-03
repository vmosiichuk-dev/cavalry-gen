import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { leader, splitTail } from './leader.js';

type FrameCallback = (time: number) => void;

/**
 * `leader` is browser-only. The test environment is plain Node, so these
 * doubles stand in for the DOM node, ResizeObserver, animation frames and
 * document.fonts. They let us assert the scheduling contract that fixes
 * stale widths after a non-last row is removed from an unkeyed each.
 */
let frames: FrameCallback[];
let frameId: number;
let cancelledFrames: number[];
let resolveFonts: () => void;
let observers: FakeResizeObserver[];

class FakeResizeObserver {
	targets: unknown[] = [];
	disconnected = false;

	constructor(private readonly callback: () => void) {
		observers.push(this);
	}

	observe(target: unknown) {
		this.targets.push(target);
	}

	unobserve() {}

	disconnect() {
		this.disconnected = true;
	}

	trigger() {
		this.callback();
	}
}

function flushFrames() {
	const pending = frames;
	frames = [];
	for (const callback of pending) callback(0);
}

function createRow() {
	const widthWrites: string[] = [];
	let currentWidth = 'stale-width';

	const action = {
		style: {
			get width() {
				return currentWidth;
			},
			set width(value: string) {
				widthWrites.push(value);
				currentWidth = value;
			},
			removeProperty(prop: string) {
				if (prop === 'width') {
					widthWrites.push('');
					currentWidth = '';
				}
			},
		},
		get offsetWidth() {
			return 90;
		},
		getBoundingClientRect: () => ({ left: 80 }),
	};

	const parent = {};
	const node = {
		parentElement: parent,
		querySelector: (selector: string) =>
			selector === '.tracker-alostasis-registry__action' ? action : null,
		getBoundingClientRect: () => ({ left: 0, width: 300 }),
	};

	return {
		node: node as unknown as HTMLElement,
		parent,
		action,
		widthWrites,
	};
}

beforeEach(() => {
	frames = [];
	frameId = 0;
	cancelledFrames = [];
	observers = [];

	vi.stubGlobal('requestAnimationFrame', (callback: FrameCallback) => {
		frames.push(callback);
		return ++frameId;
	});
	vi.stubGlobal('cancelAnimationFrame', (id: number) => {
		cancelledFrames.push(id);
	});
	vi.stubGlobal('ResizeObserver', FakeResizeObserver);
	const fontsReady = new Promise<void>((resolve) => {
		resolveFonts = resolve;
	});
	vi.stubGlobal('document', { fonts: { ready: fontsReady } });
});

afterEach(async () => {
	// Let the font-ready callback run while the doubles are still installed.
	resolveFonts();
	await Promise.resolve();
	flushFrames();
	vi.unstubAllGlobals();
});

describe('leader', () => {
	it('measures on mount, clears the previous width first, and observes row + list', () => {
		const row = createRow();

		leader(row.node, 'a phrase');

		expect(row.widthWrites[0]).toBe('');
		expect(row.action.style.width).toBe('220px');
		expect(observers[0].targets).toContain(row.node);
		expect(observers[0].targets).toContain(row.parent);
	});

	it('re-measures on update even when the phrase is unchanged', () => {
		const row = createRow();
		const payload = leader(row.node, 'a phrase');
		row.action.style.width = 'stale-again';
		row.widthWrites.length = 0;

		// The old `phrase === lastPhrase` guard made this a no-op, leaving the
		// width computed for the phrase previously shown by this DOM node.
		payload.update('a phrase');

		expect(frames).toHaveLength(1);
		flushFrames();
		expect(row.widthWrites[0]).toBe('');
		expect(row.action.style.width).toBe('220px');
		payload.destroy();
	});

	it('coalesces several updates into one deferred measurement', () => {
		const row = createRow();
		const payload = leader(row.node, 'a');
		row.widthWrites.length = 0;

		payload.update('b');
		payload.update('c');
		payload.update('d');

		expect(frames).toHaveLength(1);
		expect(row.widthWrites).toHaveLength(0);
		flushFrames();
		expect(row.widthWrites.filter((write) => write === '')).toHaveLength(1);
		payload.destroy();
	});

	it('re-measures when the list resizes but the row box does not', () => {
		const row = createRow();
		const payload = leader(row.node, 'a');
		row.action.style.width = 'stale';
		row.widthWrites.length = 0;

		observers[0].trigger();

		expect(frames).toHaveLength(1);
		flushFrames();
		expect(row.action.style.width).toBe('220px');
		payload.destroy();
	});

	it('re-measures when web fonts finish loading', async () => {
		const row = createRow();
		const payload = leader(row.node, 'a');
		row.action.style.width = 'stale';
		row.widthWrites.length = 0;

		resolveFonts();
		await Promise.resolve();
		flushFrames();

		expect(row.action.style.width).toBe('220px');
		payload.destroy();
	});

	it('cancels pending work, disconnects the observer and clears the width on destroy', () => {
		const row = createRow();
		const payload = leader(row.node, 'a');
		payload.update('b');
		const pendingId = frameId;
		row.action.style.width = 'stale';

		payload.destroy();

		expect(cancelledFrames).toContain(pendingId);
		expect(observers[0].disconnected).toBe(true);
		expect(row.action.style.width).toBe('');
		flushFrames();
		expect(row.action.style.width).toBe('');
	});
});

describe('splitTail', () => {
	it('splits off the last word', () => {
		expect(splitTail('досвід який зчитає ядро')).toEqual({
			prefix: 'досвід який зчитає ',
			tail: 'ядро',
		});
	});

	it('caps an unbreakable tail at MAX_TAIL_CHARS', () => {
		const phrase = 'a'.repeat(40);
		const { prefix, tail } = splitTail(phrase);
		expect(tail).toHaveLength(24);
		expect(prefix + tail).toBe(phrase);
	});
});
