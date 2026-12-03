<script lang="ts">
	import gsap from 'gsap';
	import { onMount } from 'svelte';

	type Props = {
		/** The face value to land on (1–6 or 1–3). */
		target: number;
		/** Cube edge length in px. */
		size?: number;
		/** Total spin duration in seconds. */
		duration?: number;
		/** Delay before spin starts. */
		delay?: number;
		/** Called when the die finishes animating. */
		onComplete?: () => void;
		/** Called when the die actually lands (clack moment). */
		onLand?: () => void;
		/** Render as a d3 cube (faces map 1,2 → 1 · 3,4 → 2 · 5,6 → 3). */
		mode?: 'd6' | 'd3';
	};

	let {
		target,
		size = 80,
		duration = 1.4,
		delay = 0,
		onComplete,
		onLand,
		mode = 'd6',
	}: Props = $props();

	let cubeWrap = $state<HTMLDivElement | null>(null);
	let cube = $state<HTMLDivElement | null>(null);
	let landed = $state<boolean>(false);

	let half = $derived(size / 2);

	/** Rotation (X, Y) in degrees that brings each face to the front.
	 *  Face 3 is on the bottom (rotateX(-90) in CSS) → needs rotateX(+90) to come forward.
	 *  Face 4 is on the top    (rotateX(+90) in CSS) → needs rotateX(-90) to come forward.
	 */
	const faceRotations: Record<number, [number, number]> = {
		1: [0, 0],
		2: [0, -90],
		3: [90, 0],
		4: [-90, 0],
		5: [0, 90],
		6: [0, 180],
	};

	const randomFullSpins = (): [number, number] => {
		// Single consistent tumble direction.
		const dir = Math.random() > 0.5 ? 1 : -1;

		// Both spins must be multiples of 360° or the die lands tilted.
		const turnsX = Math.floor(Math.random() * 2) + 2; // 2–3 full turns
		const ratio = 1.3 + Math.random() * 0.4; // 1.3–1.7
		const turnsY = Math.round(turnsX * ratio); // 3–5 full turns
		const spinX = turnsX * 360;
		const spinY = turnsY * 360;

		return [spinX * dir, spinY * dir];
	};

	/**
	 * d3 mode: the six physical faces map onto three values in pairs —
	 * 1,2 → 1 · 3,4 → 2 · 5,6 → 3. Kept as an explicit map so a face value
	 * is never derived with remainder math.
	 */
	const D3_FACE_VALUE: Record<number, number> = {
		1: 1,
		2: 1,
		3: 2,
		4: 2,
		5: 3,
		6: 3,
	};

	/**
	 * Physical face a d3 result lands on. Faces 1, 4 and 5 are used so the
	 * die never settles on the bottom face (3), which had rendering issues.
	 */
	const D3_RESULT_FACE: Record<number, number> = {
		1: 1,
		2: 4,
		3: 5,
	};

	const buildPips = (face: number): { row: number; col: number }[] => {
		const pipFace = mode === 'd3' ? (D3_FACE_VALUE[face] ?? 1) : face;

		// 3×3 grid positions for pips (row, col) 0-based.
		switch (pipFace) {
			case 1:
				return [{ row: 1, col: 1 }];
			case 2:
				return [
					{ row: 0, col: 0 },
					{ row: 2, col: 2 },
				];
			case 3:
				return [
					{ row: 0, col: 0 },
					{ row: 1, col: 1 },
					{ row: 2, col: 2 },
				];
			case 4:
				return [
					{ row: 0, col: 0 },
					{ row: 0, col: 2 },
					{ row: 2, col: 0 },
					{ row: 2, col: 2 },
				];
			case 5:
				return [
					{ row: 0, col: 0 },
					{ row: 0, col: 2 },
					{ row: 1, col: 1 },
					{ row: 2, col: 0 },
					{ row: 2, col: 2 },
				];
			case 6:
				return [
					{ row: 0, col: 0 },
					{ row: 0, col: 2 },
					{ row: 1, col: 0 },
					{ row: 1, col: 2 },
					{ row: 2, col: 0 },
					{ row: 2, col: 2 },
				];
			default:
				return [];
		}
	};

	onMount(() => {
		if (!cube) return;
		// In d3 mode the result (1–3) selects a physical face via an explicit
		// table instead of arithmetic on the target.
		const effectiveTarget = mode === 'd3' ? (D3_RESULT_FACE[target] ?? target) : target;
		const [baseX, baseY] = faceRotations[effectiveTarget] ?? [0, 0];
		// NB: out-of-range targets fall back to face 1 silently.
		// Callers are responsible for validating target against dice sides.
		const [spinX, spinY] = randomFullSpins();
		const dir = Math.sign(spinX);

		// Decoupled kick: random 30–60° regardless of destination.
		// Smaller kick than the d20 so the cube feels heavier/slower.
		const kickX = Math.floor(Math.random() * 31) + 30;
		const kickY = Math.floor(Math.random() * 31) + 30;

		// Animate a plain proxy object via GSAP. onUpdate manually composes
		// the transform string so GSAP's shortest-path logic is bypassed.
		const rot = { x: 0, y: 0 };
		gsap.set(cube, { transform: 'rotateX(0deg) rotateY(0deg)' });

		const tl = gsap.timeline({
			delay,
			onUpdate: () => {
				if (cube) {
					cube.style.transform = `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`;
				}
			},
			onComplete: () => {
				if (!landed) {
					landed = true;
					onLand?.();
				}
				onComplete?.();
			},
		});

		// Phase 1 — Quick throw/kick. Same direction as the main tumble.
		tl.to(rot, {
			x: kickX * dir,
			y: kickY * dir,
			duration: 0.15,
			ease: 'power2.out',
		});

		// Phase 2 — Main tumble. Interpolates monotonically from kick to final.
		tl.to(rot, {
			x: baseX + spinX,
			y: baseY + spinY,
			duration,
			ease: 'power3.out',
		});

		// Kill the timeline on destroy so a skipped/removed die can never fire
		// a stale onComplete into the next batch's completion count.
		return () => {
			tl.kill();
		};
	});
</script>

<div class="die-cube__wrap" bind:this={cubeWrap} style="width: {size}px; height: {size}px;">
	<div class="die-cube" bind:this={cube} style="width: {size}px; height: {size}px; transform-style: preserve-3d;">
		{#each [1, 2, 3, 4, 5, 6] as face}
			<div
				class="die-cube__face die-cube__face-{face}"
				style="
					width: {size}px;
					height: {size}px;
					transform: {
						face === 1 ? `translateZ(${half}px)` :
						face === 2 ? `rotateY(90deg) translateZ(${half}px)` :
						face === 3 ? `rotateX(-90deg) translateZ(${half}px)` :
						face === 4 ? `rotateX(90deg) translateZ(${half}px)` :
						face === 5 ? `rotateY(-90deg) translateZ(${half}px)` :
						`rotateY(180deg) translateZ(${half}px)`
					};
				"
			>
				<div class="die-cube__pip-grid">
					{#each buildPips(face) as pip}
						<div
							class="die-cube__pip"
							style="grid-row: {pip.row + 1}; grid-column: {pip.col + 1};"
						></div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.die-cube__wrap {
		perspective: 600px;
		display: inline-flex;
		flex-shrink: 0;
	}

	.die-cube {
		position: relative;
		transform-style: preserve-3d;
	}

	.die-cube__face {
		position: absolute;
		inset: 0;
		backface-visibility: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(145deg, var(--card), var(--secondary));
		border: 2px solid var(--border);
		border-radius: calc(var(--radius-sm) * 0.6);
		box-shadow: inset 0 0 8px var(--black-35);
	}

	.die-cube__pip-grid {
		display: grid;
		grid-template-rows: repeat(3, 1fr);
		grid-template-columns: repeat(3, 1fr);
		width: 65%;
		height: 65%;
		gap: 8%;
	}

	.die-cube__pip {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		background: var(--gold);
		box-shadow: inset 0 1px 2px var(--black-40), 0 0 2px var(--cav-glow);
		place-self: center;
	}
</style>