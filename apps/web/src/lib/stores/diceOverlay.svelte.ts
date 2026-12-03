export interface DieConfig {
	sides: 6 | 20 | 3 | 66;
	target: number;
}

export interface RollBatch {
	dice: DieConfig[];
	/** If true, all dice roll simultaneously. If false, sequential stagger. */
	parallel: boolean;
	/** Called when every die has finished animating. */
	onComplete?: () => void;
	/** Called after the overlay backdrop has faded out and the modal is fully dismissed. */
	onDismiss?: () => void;
}

const RATTLE_SRC = '/sound/dice-1.mp3';

function audioAvailable() {
	return typeof Audio !== 'undefined';
}

/** Play a looping rattle while dice are spinning.
 *  Creates a fresh <audio> element per batch so tab switches never
 *  taint the state of a reused element. */
export function playDiceRattle(): () => void {
	if (!audioAvailable()) return () => {};
	const rattle = new Audio(RATTLE_SRC);
	rattle.loop = true;
	rattle.volume = 0.25;
	rattle.play().catch(() => {});

	return () => {
		rattle.pause();
		rattle.currentTime = 0;
	};
}

class DiceOverlayStore {
	/** Currently visible dice in the overlay. */
	active = $state<RollBatch | null>(null);
	/** True while any animation is in progress. */
	isRolling = $state(false);
	/** Queue of pending batches. */
	#queue: RollBatch[] = [];
	/** ID of the current close-timeout so we can cancel if a new roll fires. */
	#closeTimeout: ReturnType<typeof setTimeout> | null = null;

	play(batch: RollBatch) {
		if (this.#closeTimeout) {
			clearTimeout(this.#closeTimeout);
			this.#closeTimeout = null;
		}

		this.#queue.push(batch);
		if (!this.isRolling) {
			this.#runNext();
		}
	}

	#runNext() {
		const batch = this.#queue.shift();
		if (!batch) {
			this.isRolling = false;
			this.active = null;
			return;
		}

		this.isRolling = true;
		this.active = batch;
	}

	/** Called by DiceOverlay when its GSAP timeline finishes. */
	finishBatch() {
		if (!this.active) return;
		const batch = this.active;
		if (batch?.onComplete) {
			batch.onComplete();
		}
		if (this.#closeTimeout) return; // already finishing

		// Keep the backdrop visible for a brief moment, then dismiss.
		this.#closeTimeout = setTimeout(() => {
			this.#closeTimeout = null;
			this.#runNext();
			if (batch?.onDismiss) {
				batch.onDismiss();
			}
		}, 500);
	}

	/** Immediately dismiss current overlay and clear queue. */
	skip() {
		if (this.#closeTimeout) {
			clearTimeout(this.#closeTimeout);
			this.#closeTimeout = null;
		}
		const batch = this.active;
		// Notify the active batch so consumers (e.g. RollField) can unlock UI.
		batch?.onComplete?.();
		this.active = null;
		this.isRolling = false;
		this.#queue = [];
		batch?.onDismiss?.();
	}
}

export const diceOverlay = new DiceOverlayStore();
