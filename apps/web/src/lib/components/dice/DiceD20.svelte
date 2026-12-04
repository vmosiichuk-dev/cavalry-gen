<script lang="ts">
	import gsap from 'gsap';
	import { onMount } from 'svelte';

	type Props = {
		/** The face value to land on (1–20). */
		target: number;
		/** Bounding square edge length in px (codepen uses 200px base). */
		size?: number;
		/** Total spin duration in seconds. */
		duration?: number;
		/** Delay before spin starts. */
		delay?: number;
		/** Called when the die finishes animating. */
		onComplete?: () => void;
		/** Called when the die actually lands (clack moment). */
		onLand?: () => void;
	};

	let { target, size = 160, duration = 1.4, delay = 0, onComplete, onLand }: Props = $props();

	let die = $state<HTMLDivElement | null>(null);
	let landed = $state<boolean>(false);

	/* ── geometry derived from the codepen (200px base container) ── */
	const faceWidth = $derived(Math.round(size * 0.5));
	const faceHeight = $derived(Math.round(faceWidth * 0.86));

	const tz = $derived(Math.round(faceWidth * 0.335));
	const ty = $derived(Math.round(-faceHeight * 0.15));
	const ringTz = $derived(Math.round(faceWidth * 0.75));
	const ringTy = $derived(Math.round(faceHeight * 0.78 + ty));
	const lowerTz = $derived(tz);
	const lowerTy = $derived(Math.round(faceHeight * 0.78 + ringTy));

	const ANGLE = 53;
	const RING_ANGLE = -11;
	const SIDE_ANGLE = 72;

	/**
	 * Exact per-face transforms ordered nth-child(1) to nth-child(20).
	 */
	const faceTransforms = $derived([
		/* 1–5  top ring */
		`rotateY(0deg) translateZ(${tz}px) translateY(${ty}px) rotateX(${ANGLE}deg)`,
		`rotateY(-${SIDE_ANGLE}deg) translateZ(${tz}px) translateY(${ty}px) rotateX(${ANGLE}deg)`,
		`rotateY(-${SIDE_ANGLE * 2}deg) translateZ(${tz}px) translateY(${ty}px) rotateX(${ANGLE}deg)`,
		`rotateY(-${SIDE_ANGLE * 3}deg) translateZ(${tz}px) translateY(${ty}px) rotateX(${ANGLE}deg)`,
		`rotateY(-${SIDE_ANGLE * 4}deg) translateZ(${tz}px) translateY(${ty}px) rotateX(${ANGLE}deg)`,
		/* 6–10  middle ring (inverted) */
		`rotateY(360deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateZ(180deg) rotateX(${RING_ANGLE}deg)`,
		`rotateY(288deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateZ(180deg) rotateX(${RING_ANGLE}deg)`,
		`rotateY(216deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateZ(180deg) rotateX(${RING_ANGLE}deg)`,
		`rotateY(144deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateZ(180deg) rotateX(${RING_ANGLE}deg)`,
		`rotateY(72deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateZ(180deg) rotateX(${RING_ANGLE}deg)`,
		/* 11–15  middle ring */
		`rotateY(252deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateX(${RING_ANGLE}deg)`,
		`rotateY(324deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateX(${RING_ANGLE}deg)`,
		`rotateY(396deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateX(${RING_ANGLE}deg)`,
		`rotateY(468deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateX(${RING_ANGLE}deg)`,
		`rotateY(540deg) translateZ(${ringTz}px) translateY(${ringTy}px) rotateX(${RING_ANGLE}deg)`,
		/* 16–20  bottom ring */
		`rotateY(-108deg) translateZ(${lowerTz}px) translateY(${lowerTy}px) rotateZ(180deg) rotateX(${ANGLE}deg)`,
		`rotateY(-36deg) translateZ(${lowerTz}px) translateY(${lowerTy}px) rotateZ(180deg) rotateX(${ANGLE}deg)`,
		`rotateY(36deg) translateZ(${lowerTz}px) translateY(${lowerTy}px) rotateZ(180deg) rotateX(${ANGLE}deg)`,
		`rotateY(108deg) translateZ(${lowerTz}px) translateY(${lowerTy}px) rotateZ(180deg) rotateX(${ANGLE}deg)`,
		`rotateY(180deg) translateZ(${lowerTz}px) translateY(${lowerTy}px) rotateZ(180deg) rotateX(${ANGLE}deg)`,
	]);

	/**
	 * Base parent rotations that bring each face to the front.
	 * Extracted from the codepen’s .die[data-face="N"] CSS rules.
	 */
	const faceRotations: Record<number, [number, number, number]> = {
		1: [-53, 0, 0],
		2: [-53, 72, 0],
		3: [-53, 144, 0],
		4: [-53, 216, 0],
		5: [-53, 288, 0],
		6: [11, 0, 180],
		7: [11, 72, 180],
		8: [11, 144, 180],
		9: [11, 216, 180],
		10: [11, 288, 180],
		11: [11, -252, 0],
		12: [11, -324, 0],
		13: [11, -396, 0],
		14: [11, -468, 0],
		15: [11, -540, 0],
		16: [127, -72, 0],
		17: [127, -144, 0],
		18: [127, -216, 0],
		19: [127, -288, 0],
		20: [127, -360, 0],
	};

	const randomFullSpins = (): [number, number, number] => {
		// Single consistent tumble direction
		const dir = Math.random() > 0.5 ? 1 : -1;

		// Both spins must be multiples of 360° or the die lands tilted.
		const turnsX = Math.floor(Math.random() * 2) + 2; // 2–3 full turns
		const ratio = 1.3 + Math.random() * 0.4; // 1.3–1.7
		const turnsY = Math.round(turnsX * ratio); // 3–5 full turns
		const spinX = turnsX * 360;
		const spinY = turnsY * 360;

		// No Z spin — any non-multiple-of-360° Z spin breaks final face
		// orientation for faces where baseZ ≠ 0 (faces 6–10 have baseZ=180).
		const spinZ = 0;

		return [spinX * dir, spinY * dir, spinZ];
	};

	onMount(() => {
		if (!die) return;
		const [baseX, baseY, baseZ] = faceRotations[target] ?? [0, 0, 0];
		const [spinX, spinY, spinZ] = randomFullSpins();
		const dir = Math.sign(spinX);

		// Decoupled kick: random 45–90° regardless of destination.
		const kickX = Math.floor(Math.random() * 2) * 45 + 45;
		const kickY = Math.floor(Math.random() * 2) * 45 + 45;

		// Animate a plain proxy object via GSAP. onUpdate manually composes
		// the transform string so GSAP's shortest-path logic (which caused
		// mid-air direction reversal) is completely bypassed.
		const rot = { x: 0, y: 0, z: 0 };
		gsap.set(die, { transform: 'rotateX(0deg) rotateZ(0deg) rotateY(0deg)' });

		const tl = gsap.timeline({
			delay,
			onUpdate: () => {
				if (die) {
					die.style.transform = `rotateX(${rot.x}deg) rotateZ(${rot.z}deg) rotateY(${rot.y}deg)`;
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

		// Phase 1 — Quick throw/kick. Same direction as the main tumble
		// so motion never visually reverses.
		tl.to(rot, {
			x: kickX * dir,
			y: kickY * dir,
			z: 0,
			duration: 0.15,
			ease: 'power2.out',
		});

		// Phase 2 — Main tumble. Because we interpolate the proxy object
		// numerically, rot.x simply increases (or decreases) monotonically
		// from the kick value to the final value — no shortest-path snap.
		tl.to(rot, {
			x: baseX + spinX,
			y: baseY + spinY,
			z: baseZ + spinZ,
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

<div class="die__wrap" style="width: {size}px; height: {size}px;">
	<div class="die" bind:this={die} style="width: {size}px; height: {size}px;">
		{#each faceTransforms as transform, i (i)}
			<div
				class="die__face"
				style="transform: {transform}; --fw: {faceWidth}px; --fh: {faceHeight}px;"
			>
				<span
					class="die__face-inner"
					style="--fw: {faceWidth}px; --fh: {faceHeight}px;"
				></span>
				<span
					class="die__face-number"
					style="--fw: {faceWidth}px; --fh: {faceHeight}px;"
				>
					{i + 1}
				</span>
			</div>
		{/each}
	</div>
</div>

<style>
	.die__wrap {
		perspective: 600px;
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		position: relative;
	}

	.die {
		position: absolute;
		transform-style: preserve-3d;
	}

	.die__face {
		position: absolute;
		left: 50%;
		top: 0;
		margin: 0 calc(var(--fw) * -0.5);
		border-left: calc(var(--fw) * 0.5) solid transparent;
		border-right: calc(var(--fw) * 0.5) solid transparent;
		border-bottom: var(--fh) solid var(--border);
		width: 0;
		height: 0;
		transform-style: preserve-3d;
		backface-visibility: hidden;
	}

	/* Inner fill triangle — scaled 0.97 and centered, leaving a ~1px border */
	.die__face-inner {
		position: absolute;
		left: 50%;
		top: calc(var(--fh) * 0.015);
		margin: 0 calc(var(--fw) * -0.485);
		border-left: calc(var(--fw) * 0.5) solid transparent;
		border-right: calc(var(--fw) * 0.46) solid transparent;
		border-bottom: calc(var(--fh) * 0.98) solid var(--card);
		width: 0;
		height: 0;
		transform-style: preserve-3d;
		backface-visibility: hidden;
	}

	.die__face-number {
		position: absolute;
		top: calc(var(--fh) * 0.28);
		left: calc(var(--fw) * -1);
		color: var(--gold);
		font-size: calc(var(--fh) * 0.38);
		font-weight: 700;
		text-align: center;
		line-height: calc(var(--fh) * 0.8);
		width: calc(var(--fw) * 2);
		height: var(--fh);
		text-shadow: 0 0 6px var(--cav-glow),
			0 1px 2px var(--black-60);
		font-family: inherit;
		pointer-events: none;
		user-select: none;
		z-index: 1;
	}
</style>