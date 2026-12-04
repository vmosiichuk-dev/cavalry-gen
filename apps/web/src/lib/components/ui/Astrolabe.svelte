<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		class?: ClassValue;
		spin?: boolean;
	};

	let { class: className = '', spin = false }: Props = $props();

	const ticks = Array.from({ length: 60 });
	const majorTicks = Array.from({ length: 12 });
	const p = (n: number) => Number(n.toFixed(3));
</script>

<svg
	viewBox="0 0 400 400"
	class={['astrolabe', className]}
	fill="none"
	stroke="currentColor"
	aria-hidden="true"
	focusable="false"
>
	<g class={[spin && 'astrolabe--spin']}>
		<circle cx="200" cy="200" r="196" stroke-width="0.75" opacity="0.5" />
		<circle cx="200" cy="200" r="168" stroke-width="0.5" opacity="0.35" />
		<circle cx="200" cy="200" r="120" stroke-width="0.75" opacity="0.5" />
		<circle cx="200" cy="200" r="78" stroke-width="0.5" opacity="0.4" />
		<circle cx="200" cy="200" r="40" stroke-width="0.75" opacity="0.6" />

		{#each ticks as _, i}
			{@const a = (i / 60) * Math.PI * 2}
			{@const r1 = 168}
			{@const r2 = 174}
			<line
				x1={p(200 + Math.cos(a) * r1)}
				y1={p(200 + Math.sin(a) * r1)}
				x2={p(200 + Math.cos(a) * r2)}
				y2={p(200 + Math.sin(a) * r2)}
				stroke-width="0.75"
				opacity="0.5"
			/>
		{/each}

		{#each majorTicks as _, i}
			{@const a = (i / 12) * Math.PI * 2}
			<line
				x1={p(200 + Math.cos(a) * 40)}
				y1={p(200 + Math.sin(a) * 40)}
				x2={p(200 + Math.cos(a) * 168)}
				y2={p(200 + Math.sin(a) * 168)}
				stroke-width="0.5"
				opacity="0.28"
			/>
		{/each}

		<polygon
			points="200,168 227.7,184 227.7,216 200,232 172.3,216 172.3,184"
			stroke-width="0.9"
			opacity="0.7"
		/>
		<circle cx="200" cy="200" r="6" stroke-width="0.9" opacity="0.7" />
		<line x1="4" y1="200" x2="396" y2="200" stroke-width="0.4" opacity="0.22" />
		<line x1="200" y1="4" x2="200" y2="396" stroke-width="0.4" opacity="0.22" />
	</g>
</svg>

<style>
	.astrolabe {
		color: var(--gold);
	}

	.astrolabe--spin {
		transform-origin: center;
		animation: spin-slow 120s linear infinite;
	}
</style>