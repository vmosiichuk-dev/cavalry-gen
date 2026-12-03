const LEADER_MAX_ITERATIONS = 8;

const MAX_TAIL_CHARS = 24;

/**
 * Splits a phrase into a free-wrapping prefix and a tail that is glued to the
 * action with a non-breaking space inside a `white-space: nowrap` wrapper
 * (see the phrase rendering in PlayTracker). When the tail does not fit on its
 * line, it wraps down together with the dots and the button instead of leaving
 * the action stranded on a line of its own — the classic TOC-leader pattern.
 *
 * The tail is the last word, falling back to the last `MAX_TAIL_CHARS`
 * characters for unbreakable words so the tail + button always fit a row.
 */
export function splitTail(phrase: string): { prefix: string; tail: string } {
	const lastSpace = phrase.lastIndexOf(' ');
	const lastWord = phrase.slice(lastSpace + 1);
	if (lastWord.length <= MAX_TAIL_CHARS) {
		return { prefix: phrase.slice(0, lastSpace + 1), tail: lastWord };
	}
	return {
		prefix: phrase.slice(0, phrase.length - MAX_TAIL_CHARS),
		tail: phrase.slice(-MAX_TAIL_CHARS),
	};
}

/**
 * Stretches the dotted leader of a registry row so it starts right after the
 * phrase's tail and ends flush with the row's right edge, keeping the
 * СПИСАТИ button in its corner.
 *
 * Attach with `use:leader={phrase}`. The row list is an unkeyed each, so
 * removing a non-last failure reuses a DOM node for a different phrase —
 * measurements are deferred to an animation frame (and coalesced) so they
 * always see the text Svelte has just applied. Re-measures on every update,
 * when the row or its list is resized, and when web fonts finish loading.
 */
export function leader(node: HTMLElement, _phrase: string) {
	let destroyed = false;
	let frame = 0;
	let observedList: Element | null = null;

	const measure = () => {
		const action = node.querySelector<HTMLElement>('.tracker-alostasis-registry__action');
		if (!action) return;

		// Reset to the natural shrink-to-fit width (dots floor + gap + button).
		action.style.width = '';
		const natural = action.offsetWidth;
		const rowRect = node.getBoundingClientRect();

		let width = natural;
		for (let i = 0; i < LEADER_MAX_ITERATIONS; i++) {
			action.style.width = `${width}px`;

			// The action is inline and sits right after the glued tail word:
			// grow the dots so its right edge lands flush with the row's.
			const actionLeft = action.getBoundingClientRect().left - rowRect.left;
			const next = Math.max(rowRect.width - actionLeft, natural);
			if (Math.abs(next - width) < 0.5) return; // converged, width applied
			width = next;
		}
		action.style.width = `${width}px`;
	};

	const observer = new ResizeObserver(() => {
		schedule();
	});

	// A row's own box can stay the same size when a sibling is removed (both
	// phrases may be single-line), but the list height always changes. New rows
	// can be offscreen at mount, so the list is also re-checked on each frame.
	const observeList = () => {
		const list = node.parentElement;
		if (list && list !== observedList) {
			observer.observe(list);
			observedList = list;
		}
	};

	// One removal shifts several rows, so coalesce their update() calls into a
	// single measurement that runs after Svelte has applied the new row text.
	const schedule = () => {
		if (destroyed || frame) return;
		frame = requestAnimationFrame(() => {
			frame = 0;
			if (destroyed) return;
			observeList();
			measure();
		});
	};

	measure();
	observer.observe(node);
	observeList();

	void document.fonts?.ready.then(() => {
		if (destroyed) return;
		schedule();
	});

	return {
		update(_next: string) {
			schedule();
		},
		destroy() {
			destroyed = true;
			if (frame) cancelAnimationFrame(frame);
			observer.disconnect();
			node
				.querySelector<HTMLElement>('.tracker-alostasis-registry__action')
				?.style.removeProperty('width');
		},
	};
}
