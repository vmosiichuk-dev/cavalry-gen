<script lang="ts">
	import gsap from 'gsap';
	import { onMount, tick } from 'svelte';
	import { rollMode } from '$lib/stores/rollMode.svelte.js';

	let diceImg = $state<HTMLImageElement | null>(null);
	let labelDigital = $state<HTMLSpanElement | null>(null);
	let labelPhysical = $state<HTMLSpanElement | null>(null);
	let labelsReady = $state<boolean>(false);
	let hasToggled = $state<boolean>(false);
	let mounted = false;

	onMount(async () => {
		rollMode.hydrate();
		labelsReady = true;
		await tick();
		mounted = true;

		const mode = rollMode.mode;
		const visibleLabel = mode === 'digital' ? labelDigital : labelPhysical;

		if (visibleLabel) {
			gsap.fromTo(
				visibleLabel,
				{ opacity: 0, y: -10 },
				{
					opacity: 1,
					y: 0,
					duration: 0.3,
					ease: 'power2.out',
				}
			);
		}

		if (diceImg) {
			gsap.fromTo(
				diceImg,
				{ opacity: 0, scale: 0.5, rotation: -180 },
				{
					opacity: 1,
					scale: 1,
					rotation: 0,
					duration: 0.5,
					ease: 'back.out(2)',
				}
			);
		}
	});

	$effect(() => {
		const mode = rollMode.mode;
		if (!mounted) return;

		const outgoing = mode === 'digital' ? labelPhysical : labelDigital;
		const incoming = mode === 'digital' ? labelDigital : labelPhysical;

		if (outgoing && incoming) {
			const tl = gsap.timeline();
			tl.to(outgoing, { y: mode === 'digital' ? -20 : 20, opacity: 0, duration: 0.12 }).fromTo(
				incoming,
				{ y: mode === 'digital' ? 20 : -20, opacity: 0 },
				{
					y: 0,
					opacity: 1,
					duration: 0.2,
					ease: 'power2.out',
				},
				0.08
			);
		}

		if (diceImg) {
			gsap.fromTo(
				diceImg,
				{ rotation: -90, scale: 0.85, opacity: 0 },
				{
					rotation: 0,
					scale: 1,
					opacity: 1,
					duration: 0.5,
					ease: 'back.out(1)',
				}
			);
		}
	});
</script>

<button
	type="button"
	class="roll-mode-toggle"
	onclick={() => { hasToggled = true; rollMode.toggle(); }}
	aria-label="Режим кидка: {rollMode.mode === 'digital' ? 'Віртуальні кістки' : 'Фізичні кістки'}"
>
	{#if labelsReady}
		<span class="roll-mode-toggle__label-wrapper">
			{#if hasToggled || rollMode.mode === 'digital'}
				<span bind:this={labelDigital} class="roll-mode-toggle__label">Віртуальні кістки</span>
			{/if}
			{#if hasToggled || rollMode.mode === 'physical'}
				<span bind:this={labelPhysical} class="roll-mode-toggle__label">Фізичні кістки</span>
			{/if}
		</span>
	{/if}
	<span class="roll-mode-toggle__icon">
		<img
			bind:this={diceImg}
			src={rollMode.mode === 'digital' ? '/deco/digital-dice.png' : '/deco/physical-dice.png'}
			alt=""
			width="32"
			height="32"
		/>
	</span>
</button>

<style>
	.roll-mode-toggle {
		position: relative;
		display: inline-grid;
		grid-auto-flow: column;
		align-items: center;
		gap: .75rem;
		padding: 0.5rem 0.625rem 0.5rem 0.75rem;
		cursor: pointer;
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--muted-foreground);
		clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px));
		transition: background 0.2s ease;
		min-width: 11.75rem;
		/*background: transparent;*/
		background: oklch(0.24 0.008 68 / 0.6);
	}

	/*.roll-mode-toggle:hover {*/
	/*	background: oklch(0.24 0.008 68 / 0.6);*/
	/*}*/

	.roll-mode-toggle__label-wrapper {
		display: inline-grid;
		grid-template-areas: 'label';
		align-items: center;
		/*max-width: 5rem;*/
	}

	.roll-mode-toggle__label {
		grid-area: label;
		white-space: wrap;
		text-decoration: underline 0.15em transparent;
		text-underline-offset: 3px;
		transition: text-decoration-color 300ms;
	}

	.roll-mode-toggle__icon {
		display: inline-flex;
		width: 2rem;
		height: 2rem;
		min-width: 2rem;
		justify-self: flex-end;
	}

	.roll-mode-toggle__icon img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: invert(1);
		opacity: 0;
	}
</style>