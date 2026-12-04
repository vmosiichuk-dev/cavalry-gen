<script lang="ts">
	import { PageFooter, PageHeader } from '$lib/components/layout/index.js';

	const CATAPHRACT_IMAGES = Array.from({ length: 7 }, (_, i) => `/images/cataphract-${i}.jpg`);
	let activeIndex = $state(Math.floor(Math.random() * CATAPHRACT_IMAGES.length));
	let glitching = $state(false);

	type FogLayer = {
		shapeClass: string;
		left: string;
		top: string;
		delay: string;
	};

	const randomFog = (count: number): FogLayer[] => {
		const shapes = ['fog-0', 'fog-1', 'fog-2', 'fog-3', 'fog-4'];
		return Array.from({ length: count }, () => ({
			shapeClass: shapes[Math.floor(Math.random() * shapes.length)],
			left: `${Math.round(Math.random() * 110 - 15)}%`,
			top: `${Math.round(Math.random() * 100 - 10)}%`,
			delay: `${-(Math.random() * 20).toFixed(2)}s`,
		}));
	};

	const fogLayers = randomFog(12);

	let timers: ReturnType<typeof setTimeout>[] = [];

	const clearAllTimers = () => {
		timers.forEach(clearTimeout);
		timers = [];
	};

	const performGlitch = () => {
		glitching = true;

		// Mid-glitch: swap the image
		const swapTimer = setTimeout(() => {
			let next: number;
			do {
				next = Math.floor(Math.random() * CATAPHRACT_IMAGES.length);
			} while (next === activeIndex);
			activeIndex = next;
		}, 250);
		timers.push(swapTimer);

		// End glitch and schedule next
		const endTimer = setTimeout(() => {
			glitching = false;
			const nextDelay = 8000 + Math.random() * 6000; // 8–14 s
			const preTimer = setTimeout(performGlitch, nextDelay);
			timers.push(preTimer);
		}, 700);
		timers.push(endTimer);
	};

	$effect(() => {
		const initialDelay = 3000 + Math.random() * 2000; // 3–5 s
		const preTimer = setTimeout(performGlitch, initialDelay);
		timers.push(preTimer);
		return () => clearAllTimers();
	});

	$effect(() => {
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	});
</script>

<svelte:head>
	<title>Cavalry Generator — Катафракт</title>
</svelte:head>

<div class="page">
	<div class={['stage', glitching && 'glitching']} aria-hidden="true">
		<div class="mech-frame">
			<div class="image-stack">
				<img
					src={CATAPHRACT_IMAGES[activeIndex]}
					alt="Катафракт"
					class="base"
					loading="eager"
				/>
				<img
					src={CATAPHRACT_IMAGES[activeIndex]}
					alt=""
					class="channel-r"
					aria-hidden="true"
				/>
				<img
					src={CATAPHRACT_IMAGES[activeIndex]}
					alt=""
					class="channel-b"
					aria-hidden="true"
				/>
				<div
					class="slice slice-1"
					style="background-image: url({CATAPHRACT_IMAGES[activeIndex]})"
					aria-hidden="true"
				></div>
				<div
					class="slice slice-2"
					style="background-image: url({CATAPHRACT_IMAGES[activeIndex]})"
					aria-hidden="true"
				></div>
				<div
					class="slice slice-3"
					style="background-image: url({CATAPHRACT_IMAGES[activeIndex]})"
					aria-hidden="true"
				></div>
				<div class="flash" aria-hidden="true"></div>
			</div>
			<div class="mech-vignette"></div>
		</div>

		{#each fogLayers as fog}
			<div
				class="fog {fog.shapeClass}"
				style="left: {fog.left}; top: {fog.top}; animation-delay: {fog.delay};"
			></div>
		{/each}

		<div class="void-overlay"></div>
		<div class="scanlines"></div>
		<div class="grain"></div>
	</div>

	<div class="content scanlines">
		<h1>Катафракт</h1>
		<p>Генератор Катафракта буде доступний пізніше.</p>
	</div>
</div>

<style>
	.page {
		position: relative;
		overflow: hidden;
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: oklch(0.08 0.02 145);
	}

	.stage {
		position: absolute;
		inset: 0;
		z-index: 0;
	}

	.mech-frame {
		position: absolute;
		inset: 0;
	}

	.image-stack {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.image-stack img,
	.image-stack .slice,
	.image-stack .flash {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.image-stack img {
		object-fit: cover;
		object-position: center 25%;
	}

	.base {
		filter: saturate(0.4) contrast(1.4) brightness(0.3) sepia(0.2) hue-rotate(60deg);
		transition: opacity 0.1s;
	}

	.channel-r,
	.channel-b,
	.slice,
	.flash {
		opacity: 0;
		pointer-events: none;
	}

	.channel-r {
		filter: hue-rotate(-90deg) saturate(3) contrast(1.5);
		mix-blend-mode: screen;
	}

	.channel-b {
		filter: hue-rotate(90deg) saturate(3) contrast(1.5);
		mix-blend-mode: screen;
	}

	.slice {
		background-size: cover;
		background-position: center 25%;
		mix-blend-mode: hard-light;
	}

	.flash {
		background: oklch(0.9 0.05 150 / 0.35);
		mix-blend-mode: overlay;
	}

	/* glitching state */
	.stage.glitching .image-stack {
		animation: glitchShake 0.08s steps(2) 8;
	}

	.stage.glitching .channel-r {
		opacity: 0.75;
		transform: translateX(-14px);
	}

	.stage.glitching .channel-b {
		opacity: 0.75;
		transform: translateX(14px);
	}

	.stage.glitching .slice {
		opacity: 1;
	}

	.stage.glitching .slice-1 {
		clip-path: inset(5% 0 82% 0);
		transform: translateX(-35px);
		animation: sliceJitter1 0.07s steps(2) 9;
	}

	.stage.glitching .slice-2 {
		clip-path: inset(32% 0 55% 0);
		transform: translateX(28px);
		animation: sliceJitter2 0.09s steps(2) 7;
	}

	.stage.glitching .slice-3 {
		clip-path: inset(68% 0 18% 0);
		transform: translateX(-20px);
		animation: sliceJitter3 0.06s steps(2) 11;
	}

	.stage.glitching .flash {
		animation: flashPop 0.7s ease-out forwards;
	}

	.stage.glitching .scanlines {
		opacity: 0.85;
	}

	.stage.glitching .grain {
		opacity: 0.3;
	}

	@keyframes glitchShake {
		0% { transform: translate(0, 0); }
		25% { transform: translate(-5px, 3px); }
		50% { transform: translate(5px, -3px); }
		75% { transform: translate(-3px, -2px); }
		100% { transform: translate(0, 0); }
	}

	@keyframes sliceJitter1 {
		0% { transform: translateX(-35px); }
		50% { transform: translateX(-15px); }
		100% { transform: translateX(-35px); }
	}

	@keyframes sliceJitter2 {
		0% { transform: translateX(28px); }
		50% { transform: translateX(8px); }
		100% { transform: translateX(28px); }
	}

	@keyframes sliceJitter3 {
		0% { transform: translateX(-20px); }
		50% { transform: translateX(0px); }
		100% { transform: translateX(-20px); }
	}

	@keyframes flashPop {
		0% { opacity: 0; }
		15% { opacity: 1; }
		30% { opacity: 0; }
		50% { opacity: 0.7; }
		70% { opacity: 0; }
		85% { opacity: 0.4; }
		100% { opacity: 0; }
	}

	.mech-vignette {
		position: absolute;
		inset: 0;
		box-shadow:
			inset 0 0 140px 60px oklch(0.04 0.03 145 / 0.95),
			inset 0 0 50px 20px oklch(0.04 0.03 145 / 0.75);
		pointer-events: none;
	}

	.void-overlay {
		position: absolute;
		inset: 0;
		background: oklch(0.06 0.04 145 / 0.45);
		pointer-events: none;
		mix-blend-mode: multiply;
	}

	/* scanlines */
	.scanlines {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 3;
		background: repeating-linear-gradient(
			0deg,
			transparent,
			transparent 2px,
			var(--moss-4-25) 2px,
			var(--moss-4-25) 4px
		);
		transition: opacity 0.15s;
		animation: scanRoll 3s ease-in-out infinite alternate;
		background-size: 100% 12px;
	}

	@keyframes scanRoll {
		0% { background-position: 0 0; }
		100% { background-position: 0 12px; }
	}

	/* grain */
	.grain {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 4;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.12'/%3E%3C/svg%3E");
		background-repeat: repeat;
		background-size: 200px 200px;
		mix-blend-mode: overlay;
		animation: grainShift 0.4s steps(4) infinite;
		transition: opacity 0.15s;
	}

	@keyframes grainShift {
		0% { transform: translate(0, 0); }
		25% { transform: translate(-2%, -1%); }
		50% { transform: translate(1%, 2%); }
		75% { transform: translate(-1%, -2%); }
		100% { transform: translate(0, 0); }
	}

	/* fog */
	.fog {
		position: absolute;
		border-radius: 50%;
		pointer-events: none;
		animation: fogDrift 20s ease-in-out infinite, fogPeek 7s ease-in-out infinite;
		mix-blend-mode: screen;
		opacity: 0;
	}

	.fog-0 {
		width: 55%;
		padding-bottom: 30%;
		background: radial-gradient(
			ellipse at center,
			oklch(0.85 0.04 150 / 0.55) 0%,
			oklch(0.6 0.06 150 / 0.2) 40%,
			transparent 65%
		);
		filter: blur(50px);
		animation-duration: 24s, 9s;
	}

	.fog-1 {
		width: 40%;
		padding-bottom: 22%;
		background: radial-gradient(
			ellipse at center,
			oklch(0.82 0.04 150 / 0.5) 0%,
			oklch(0.58 0.05 150 / 0.15) 45%,
			transparent 70%
		);
		filter: blur(60px);
		animation-duration: 20s, 8s;
	}

	.fog-2 {
		width: 48%;
		padding-bottom: 28%;
		background: radial-gradient(
			ellipse at center,
			oklch(0.88 0.04 150 / 0.6) 0%,
			oklch(0.65 0.06 150 / 0.22) 40%,
			transparent 65%
		);
		filter: blur(45px);
		animation-duration: 28s, 10s;
	}

	.fog-3 {
		width: 35%;
		padding-bottom: 20%;
		background: radial-gradient(
			ellipse at center,
			oklch(0.8 0.04 150 / 0.45) 0%,
			oklch(0.55 0.05 150 / 0.12) 45%,
			transparent 70%
		);
		filter: blur(55px);
		animation-duration: 22s, 7s;
	}

	.fog-4 {
		width: 52%;
		padding-bottom: 32%;
		background: radial-gradient(
			ellipse at center,
			oklch(0.9 0.04 150 / 0.65) 0%,
			oklch(0.7 0.06 150 / 0.25) 40%,
			transparent 60%
		);
		filter: blur(48px);
		animation-duration: 26s, 11s;
	}

	@keyframes fogDrift {
		0%, 100% { transform: translate(0, 0) scale(1); }
		25% { transform: translate(10%, -6%) scale(1.2); }
		50% { transform: translate(-6%, 8%) scale(1.1); }
		75% { transform: translate(7%, -4%) scale(1.25); }
	}

	@keyframes fogPeek {
		0%, 100% { opacity: 0; }
		20% { opacity: 0; }
		30% { opacity: 1; }
		40% { opacity: 0; }
		60% { opacity: 0; }
		70% { opacity: 0.7; }
		80% { opacity: 0; }
	}

	.content {
		position: relative;
		z-index: 5;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-sm);
		text-align: center;
		padding: var(--space-xl);
		pointer-events: none;
	}

	.content h1 {
		font-family: var(--font-sans);
		font-weight: 900;
		font-size: var(--text-4xl);
		color: var(--gold);
		text-shadow: 0 0 24px var(--gold-glow-60), 0 2px 8px oklch(0.08 0.01 70 / 0.8);
		letter-spacing: 0.04em;
	}

	.content p {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--muted-foreground);
		max-width: 28rem;
		line-height: 1.6;
		text-wrap: balance;
	}

	.cataphracts-header {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 10;
		padding: var(--space-sm) var(--space-md);
		background: linear-gradient(to bottom, var(--moss-8-80), transparent);
	}

	.cataphracts-footer {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 10;
		padding: var(--space-sm) var(--space-md);
		background: linear-gradient(to top, var(--moss-8-80), transparent);
	}
</style>
