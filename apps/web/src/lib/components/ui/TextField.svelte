<script lang="ts">
	type Props = {
		label?: string;
		value: string;
		placeholder?: string;
		id?: string;
		disabled?: boolean;
		onchange?: (value: string) => void;
		oninput?: (value: string) => void;
		onkeydown?: (event: KeyboardEvent) => void;
	};

	let {
		label,
		value,
		placeholder = '',
		id,
		disabled = false,
		onchange,
		oninput,
		onkeydown,
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	const inputId = id ?? `text-field-${Math.random().toString(36).slice(2, 9)}`;
</script>

<div class="text-field">
	{#if label}
		<label class="text-field__label" for={inputId}>{label}</label>
	{/if}
	<input
		{id}
		type="text"
		class="text-field__input"
		{placeholder}
		{disabled}
		{value}
		onchange={(e) => onchange?.(e.currentTarget.value)}
		oninput={(e) => oninput?.(e.currentTarget.value)}
		onkeydown={(e) => onkeydown?.(e)}
	/>
</div>

<style>
	.text-field {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.text-field__label {
		font-size: var(--text-sm);
		color: var(--muted-foreground);
	}

	.text-field__input {
		padding: var(--space-sm) var(--space-md);
		background: var(--card);
		color: var(--foreground);
		border: 1px solid var(--border);
		border-radius: 4px;
		font-family: inherit;
		font-size: var(--text-base);
		max-width: 24rem;
		transition: border-color 0.15s ease;
		outline: none;
	}

	.text-field__input:focus {
		border-color: var(--gold);
	}

	.text-field__input:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
