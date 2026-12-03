<script lang="ts">
	type Layout = 'row' | 'inline' | 'stacked';

	type Props = {
		label?: string;
		value?: string | number | null;
		layout?: Layout;
	};

	let { label, value, layout = 'row' }: Props = $props();
</script>

<div
	class={['data-field', layout === 'inline' && 'data-field--inline', layout === 'stacked' && 'data-field--stacked']}
>
	{#if label}
		<span class="data-field__label">{label}</span>
	{/if}
	<span class="data-field__value">{value ?? '—'}</span>
</div>

<style>
	.data-field {
		display: flex;
		gap: var(--space-sm);
		align-items: baseline;
	}

	.data-field--inline {
		flex-wrap: wrap;
		gap: var(--space-xs) var(--space-sm);
		padding: var(--space-xs) 0;
		border-bottom: 1px solid var(--border);
		justify-content: space-between;
		align-items: baseline;
	}

	.data-field--inline:last-child {
		border-bottom: none;
	}

	.data-field--stacked {
		flex-direction: column;
		gap: var(--space-xs);
		padding: var(--space-xs) 0;
	}

	.data-field--stacked .data-field__value {
		width: 100%;
	}

	.data-field__label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.22em;
		color: var(--muted-foreground);
		min-width: 6rem;
		flex-shrink: 0;
	}

	.data-field--inline .data-field__label {
		min-width: 8rem;
	}

	.data-field__value {
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--foreground);
		overflow-wrap: break-word;
		word-break: break-word;
		hyphens: auto;
	}
</style>