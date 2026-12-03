<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		class?: ClassValue;
		spin?: boolean;
	};

	let { class: className = '', spin = false }: Props = $props();

	const hex = (r: number) =>
		Array.from({ length: 6 }, (_, i) => {
			const a = (Math.PI / 3) * i - Math.PI / 6;
			return `${Number((100 + Math.cos(a) * r).toFixed(3))},${Number((100 + Math.sin(a) * r).toFixed(3))}`;
		}).join(' ');
</script>

<svg
	viewBox="0 0 200 200"
	width="100%"
	height="100%"
	class={['sigil', className, spin && 'sigil--spin']}
	fill="none"
	stroke="currentColor"
	aria-hidden="true"
	focusable="false"
>
	<!-- Nested hexagons -->
	<polygon points={hex(92)} stroke-width="0.75" opacity="0.5" />
	<polygon points={hex(70)} stroke-width="0.75" opacity="0.7" />
	<polygon points={hex(46)} stroke-width="1" />
	<polygon points={hex(24)} stroke-width="0.75" opacity="0.6" />

	<!-- Inscribed opposing triangles (hexagram) -->
	<polygon points="100,16 172,142 28,142" stroke-width="0.6" opacity="0.4" />
	<polygon points="100,184 28,58 172,58" stroke-width="0.6" opacity="0.4" />

	<!-- Spokes to each hex vertex -->
	{#each Array.from({ length: 6 }) as _, i}
		{@const a = (Math.PI / 3) * i - Math.PI / 6}
		<line
			x1={100}
			y1={100}
			x2={Number((100 + Math.cos(a) * 92).toFixed(3))}
			y2={Number((100 + Math.sin(a) * 92).toFixed(3))}
			stroke-width="0.4"
			opacity="0.35"
		/>
	{/each}

	<!-- Crosshair + center node -->
	<line x1="100" y1="4" x2="100" y2="196" stroke-width="0.4" opacity="0.3" />
	<line x1="4" y1="100" x2="196" y2="100" stroke-width="0.4" opacity="0.3" />
	<circle cx="100" cy="100" r="6" stroke-width="1" />
	<circle cx="100" cy="100" r="1.5" fill="currentColor" stroke="none" />
</svg>

<style>
	.sigil {
		color: var(--gold);
	}

	.sigil--spin {
		transform-origin: center;
		animation: spin-slow 90s linear infinite;
	}
</style>