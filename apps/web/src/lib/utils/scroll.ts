import { browser } from '$app/env';

/**
 * Scroll the app's scroll container back to the top.
 *
 * The UI lives inside a fixed-height frame and scrolling happens in the
 * `[data-scroll-container]` element (`AppShell`), not in `window`/`document`
 * (both have `overflow: hidden`). Scrolling `window` on its own is a no-op,
 * so the container must be targeted explicitly when changing generator steps.
 */
export function scrollToTop(behavior: ScrollBehavior = 'smooth'): void {
	if (!browser) return;

	const container = document.querySelector<HTMLElement>('[data-scroll-container]');
	container?.scrollTo({ top: 0, behavior });

	// Safety net for layouts where the document itself is the scroller.
	window.scrollTo({ top: 0, behavior });
}
