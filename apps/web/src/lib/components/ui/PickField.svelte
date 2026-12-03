<script lang="ts" module>
	export type PickOption = {
		value: string;
		label: string;
	};
</script>

<script lang="ts">
	type Props = {
		options: PickOption[];
		value: string | number | null;
		placeholder?: string;
		label?: string;
		disabled?: boolean;
		onSelect: (value: string) => void;
	};

	let { options, value, placeholder = '', label, disabled = false, onSelect }: Props = $props();

	const selected = $derived(value === null || value === undefined ? '' : String(value));

	const handleChange = (e: Event & { currentTarget: EventTarget & HTMLSelectElement }) => {
		const raw = e.currentTarget.value;
		if (raw === '') return;
		onSelect(raw);
	};
</script>

<div class="pick-field">
	{#if label}
		<span class="pick-field__label">{label}</span>
	{/if}

	<select
		class={['pick-field__select', selected !== '' && 'pick-field__select--selected']}
		value={selected}
		{disabled}
		onchange={handleChange}
	>
		<option value="" disabled={selected !== ''}>{placeholder}</option>

		{#each options as option}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>
</div>

<style>
	.pick-field {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.pick-field__label {
		font-size: var(--text-sm);
		color: var(--muted-foreground);
	}

	.pick-field__select {
		width: 100%;
		padding: var(--space-sm) var(--space-md);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		padding-right: 2.5rem;
		background: var(--card);
		color: var(--foreground);
		border: 1px solid var(--border);
		border-radius: 4px;
		font-family: inherit;
		font-size: var(--text-base);
		cursor: pointer;
		appearance: none;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239a8f80' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 0.75rem center;
		background-size: 12px;
	}

	.pick-field__select--selected {
		color: var(--muted-foreground);
	}

	.pick-field__select:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>