<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		label: string;
		value: string | number;
		formula?: string;
		wide?: boolean;
		children?: Snippet;
	};

	let { label, value, formula, wide = false, children }: Props = $props();
</script>

<div class={['param-card', wide && 'param-card--wide']}>
	<span class="param-card__label">{label}</span>
	<span class="param-card__value">{value}</span>
	{#if formula}
		<span class="param-card__formula">{formula}</span>
	{/if}
	{#if children}
		{@render children()}
	{/if}
</div>

<style>
	.param-card {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
		padding: var(--space-sm);
		border: 1px solid var(--border);
		border-radius: 2px;
		background: var(--secondary);
	}

	.param-card--wide {
		grid-column: 1 / -1;
	}

	.param-card__label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.22em;
		color: var(--muted-foreground);
	}

	.param-card__value {
		font-family: var(--font-sans);
		font-size: var(--text-xl);
		font-weight: 700;
		color: var(--foreground);
	}

	.param-card__formula {
		/*font-size: var(--text-xs);*/
		color: var(--muted-foreground);
	}
</style>