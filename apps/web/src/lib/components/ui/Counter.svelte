<script lang="ts">
	import { NotchedStat } from '$lib/components/ui/index.js';

	type Tone = 'gold' | 'rust';

	type Props = {
		value: number;
		min?: number;
		max?: number;
		disabled?: boolean;
		label?: string;
		tone?: Tone;
		size?: 'sm' | 'md';
		onDecrement: () => void;
		onIncrement: () => void;
	};

	let {
		value,
		min,
		max,
		disabled = false,
		label,
		tone = 'gold',
		size = 'md',
		onDecrement,
		onIncrement,
	}: Props = $props();

	const canDecrement = $derived(min === undefined || value > min);
	const canIncrement = $derived(max === undefined || value < max);
</script>

<div class="counter">
	{#if label}
		<span class="counter__label">{label}</span>
	{/if}
	<div class="counter__controls">
		<button
			type="button"
			class={['counter__btn', tone === 'rust' && 'counter__btn--rust']}
			disabled={disabled || !canDecrement}
			onclick={onDecrement}
			aria-label="Зменшити"
		>
			−
		</button>
		<NotchedStat {value} {tone} {size} grained={false} />
		<button
			type="button"
			class={['counter__btn', tone === 'rust' && 'counter__btn--rust']}
			disabled={disabled || !canIncrement}
			onclick={onIncrement}
			aria-label="Збільшити"
		>
			+
		</button>
	</div>
</div>

<style>
	.counter {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.counter__label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--muted-foreground);
	}

	.counter__controls {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	.counter__btn {
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 2px;
		border: 1px solid var(--gold-72-40);
		background: var(--bg-base-90);
		color: var(--muted-foreground);
		font-family: var(--font-mono);
		font-size: var(--text-lg);
		font-weight: 700;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition:
			border-color 0.15s ease,
			color 0.15s ease,
			background 0.15s ease,
			box-shadow 0.15s ease;
	}

	.counter__btn:hover:not(:disabled) {
		border-color: var(--gold);
		color: var(--gold);
		background: var(--gold-72-8);
	}

	.counter__btn:active:not(:disabled) {
		box-shadow: inset 0 0 8px oklch(0.72 0.1 78 / 0.2);
	}

	.counter__btn--rust:hover:not(:disabled) {
		border-color: var(--rust);
		color: var(--rust);
		background: var(--rust-8);
	}

	.counter__btn--rust:active:not(:disabled) {
		box-shadow: inset 0 0 8px oklch(0.62 0.17 42 / 0.2);
	}

	.counter__btn:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}
</style>
