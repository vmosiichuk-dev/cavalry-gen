<script lang="ts">
	import gsap from 'gsap';
	import { onMount, tick } from 'svelte';
	import { diceOverlay, playDiceRattle } from '$lib/stores/diceOverlay.svelte.js';
	import { applyRowStagger, type DieUnit, packIntoRows, SLOT_COST } from '$lib/utils/diceLayout.js';
	import DiceCube from './DiceCube.svelte';
	import DiceD20 from './DiceD20.svelte';

	type CubeDescriptor = {
		target: number;
		delay: number;
		key: string;
		mode: 'd6' | 'd3' | 'd20';
		epoch: number;
	};

	let backdrop = $state<HTMLDivElement | null>(null);
	let tray = $state<HTMLDivElement | null>(null);
	let isEntering = $state<boolean>(false);
	let stopRattle: (() => void) | null = null;
	let rattleTimeout: ReturnType<typeof setTimeout> | null = null;
	let completedCount = $state<number>(0);
	let totalDice = $state<number>(0);

	/** Rows of dice to render for the active batch, packed 3-per-row. */
	let rows = $state<CubeDescriptor[][]>([]);

	/** Incremented per batch so callbacks from destroyed/skipped dice are ignored. */
	let batchEpoch = 0;

	onMount(() => {
		const onVisibility = () => {
			if (document.hidden) {
				// Pause all GSAP timelines so dice that haven't started yet stay postponed.
				gsap.globalTimeline.pause();
				if (stopRattle) {
					stopRattle();
					stopRattle = null;
				}
				if (rattleTimeout) {
					clearTimeout(rattleTimeout);
					rattleTimeout = null;
				}
			} else {
				// Resume animations from where they left off.
				gsap.globalTimeline.resume();
				// If a roll is still active but the rattle was killed while hidden,
				// restart it so the current batch regains its sound.
				if (diceOverlay.active && !stopRattle && !rattleTimeout) {
					stopRattle = playDiceRattle();
				}
			}
		};
		document.addEventListener('visibilitychange', onVisibility);
		return () => {
			document.removeEventListener('visibilitychange', onVisibility);
		};
	});

	$effect(() => {
		const batch = diceOverlay.active;
		if (!batch) {
			// exiting
			if (isEntering) {
				isEntering = false;
				if (backdrop && tray) {
					gsap.to([backdrop, tray], {
						opacity: 0,
						duration: 0.25,
						ease: 'power2.in',
						onComplete: () => {
							rows = [];
						},
					});
				}
			}
			if (stopRattle) {
				stopRattle();
				stopRattle = null;
			}
			if (rattleTimeout) {
				clearTimeout(rattleTimeout);
				rattleTimeout = null;
			}
			return;
		}

		/** Seconds the visual dice wait before they start spinning. */
		const BASE_DELAY = 0.35;
		/** Seconds between sequential dice within a single-row batch. */
		const STAGGER = 1.5;
		/** One die's full timeline: 0.15s kick + 1.4s tumble (DiceCube/DiceD20 defaults). */
		const DIE_ANIMATION_SECONDS = 1.55;
		/** Breather after a row has landed before the next row is thrown. */
		const ROW_GAP_SECONDS = 0.25;
		/** A row starts only once the previous row has fully finished. */
		const ROW_STAGGER = DIE_ANIMATION_SECONDS + ROW_GAP_SECONDS;

		const epoch = ++batchEpoch;

		// Flatten the batch into ordered dice, keeping the original per-cube
		// delay so single-row batches behave exactly as before. A d66 result
		// is one atomic unit containing its tens + ones cubes. Keys are scoped
		// by epoch so a queued batch always remounts its dice (fresh onMount /
		// GSAP timeline) instead of reusing components from the previous one.
		const units: DieUnit<CubeDescriptor>[] = [];
		let cubeCount = 0;
		for (let i = 0; i < batch.dice.length; i++) {
			const d = batch.dice[i];
			const mode: 'd6' | 'd3' | 'd20' = d.sides === 3 ? 'd3' : d.sides === 20 ? 'd20' : 'd6';
			const delay = BASE_DELAY + (batch.parallel ? 0 : cubeCount * STAGGER);
			if (d.sides === 66) {
				const tens = Math.floor(d.target / 10);
				const ones = d.target % 10;
				units.push({
					cubes: [
						{ target: tens, delay, key: `${epoch}-${i}-tens`, mode, epoch },
						{ target: ones, delay, key: `${epoch}-${i}-ones`, mode, epoch },
					],
					cost: SLOT_COST.d66Pair,
				});
				cubeCount += 2;
			} else {
				units.push({
					cubes: [{ target: d.target, delay, key: `${epoch}-${i}`, mode, epoch }],
					cost: mode === 'd20' ? SLOT_COST.d20 : SLOT_COST.cube,
				});
				cubeCount += 1;
			}
		}

		// Multi-row batches cascade row-by-row regardless of `parallel`: a row
		// starts only after the previous one has finished (ROW_STAGGER > die
		// duration). Single-row batches keep their original per-die stagger
		// or simultaneous start unchanged.
		rows = applyRowStagger(packIntoRows(units), BASE_DELAY, ROW_STAGGER);
		completedCount = 0;
		totalDice = cubeCount;

		// Guard: ensure any leftover rattle from edge cases is stopped before starting fresh.
		if (stopRattle) {
			stopRattle();
			stopRattle = null;
		}
		if (rattleTimeout) {
			clearTimeout(rattleTimeout);
			rattleTimeout = null;
		}

		// Start the rattle after a brief lead-in so it doesn't cut in at 0.0s.
		rattleTimeout = setTimeout(() => {
			rattleTimeout = null;
			// Only start if this batch is still the active one.
			if (diceOverlay.active === batch) {
				stopRattle = playDiceRattle();
			}
		}, 350);

		tick().then(() => {
			if (!backdrop || !tray) return;
			isEntering = true;

			gsap.killTweensOf([backdrop, tray]);

			gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });

			gsap.fromTo(
				tray,
				{ opacity: 0, scale: 0.6, y: 40 },
				{ opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.4)' }
			);
		});
	});

	const onDieComplete = (epoch: number) => {
		if (epoch !== batchEpoch) return;
		completedCount += 1;
		if (completedCount >= totalDice && diceOverlay.active) {
			if (stopRattle) {
				stopRattle();
				stopRattle = null;
			}
			if (rattleTimeout) {
				clearTimeout(rattleTimeout);
				rattleTimeout = null;
			}
			diceOverlay.finishBatch();
		}
	};

	const onBackdropClick = () => {
		if (!diceOverlay.isRolling) return;
		diceOverlay.skip();
	};
</script>

{#if diceOverlay.active || rows.length > 0}
	<div
		class="dice-overlay__backdrop"
		bind:this={backdrop}
		onclick={onBackdropClick}
		onkeydown={(e) => e.key === 'Escape' && onBackdropClick()}
		role="dialog"
		aria-modal="true"
		aria-label="Кидок кісток"
		tabindex="-1"
	>
		<div class="dice-overlay__tray" bind:this={tray}>
			{#each rows as row, rowIndex (rowIndex)}
				<div class="dice-overlay__row">
					{#each row as cube (cube.key)}
						{#if cube.mode === 'd20'}
							<DiceD20
								target={cube.target}
								delay={cube.delay}
								onComplete={() => onDieComplete(cube.epoch)}
							/>
						{:else}
							<DiceCube
								target={cube.target}
								delay={cube.delay}
								mode={cube.mode}
								onComplete={() => onDieComplete(cube.epoch)}
							/>
						{/if}
					{/each}
				</div>
			{/each}
		</div>
	</div>
{/if}

<style>
	.dice-overlay__backdrop {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: flex;
		align-items: center;
		justify-content: center;
		background: oklch(0.16 0.008 70 / 0.92);
		backdrop-filter: blur(2px);
		cursor: pointer;
	}

	.dice-overlay__tray {
		cursor: default;
		pointer-events: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-lg);
		padding: var(--space-xl);
	}

	.dice-overlay__row {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		align-items: center;
		gap: var(--space-lg);
		max-width: 90vw;
	}
</style>