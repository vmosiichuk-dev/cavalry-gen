import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { scrollToTop } from './scroll.js';

vi.mock('$app/env', () => ({
	browser: true,
	dev: false,
	building: false,
	version: 'test',
}));

const container = { scrollTo: vi.fn() } as unknown as HTMLElement;

describe('scrollToTop', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubGlobal('document', { querySelector: vi.fn(() => container) });
		vi.stubGlobal('window', { scrollTo: vi.fn() });
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('scrolls the app shell container to the top', () => {
		scrollToTop();

		expect(document.querySelector).toHaveBeenCalledWith('[data-scroll-container]');
		expect(container.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
	});

	it('falls back to the window when there is no scroll container', () => {
		vi.stubGlobal('document', { querySelector: vi.fn(() => null) });

		scrollToTop('auto');

		expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
	});
});
