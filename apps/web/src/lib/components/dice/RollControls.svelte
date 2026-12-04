<script lang="ts">
	import type { Source } from '@cavalry-gen/shared-types';
	import { SOURCE } from '@cavalry-gen/shared-types';
	import { ChevronsDown, Dices } from '@lucide/svelte';

	type Props = {
		mode: Source;
		value: number | null;
		disabled?: boolean;
		physicalInput?: string;
		isPhysicalValid?: boolean;
		physicalPlaceholder?: string;
		isDigital?: boolean;
		onRoll: () => void;
		onPhysicalInput?: (val: string) => void;
		onPhysicalConfirm?: () => void;
		/** Muted "placeholder" styling for the die readout (e.g. d66 lookup keys). */
		stickyDie?: boolean;
		/** Force "Кинути" even when a value exists (accumulating roll lists). */
		stickyLabel?: boolean;
	};

	let {
		mode,
		value,
		disabled = false,
		physicalInput = '',
		isPhysicalValid = false,
		physicalPlaceholder = '',
		isDigital = true,
		onRoll,
		onPhysicalInput,
		onPhysicalConfirm,
		stickyDie = false,
		stickyLabel = false,
	}: Props = $props();

	const handlePhysicalKeydown = (e: KeyboardEvent) => {
		if (e.key === 'Enter') {
			if (isPhysicalValid) onPhysicalConfirm?.();
			return;
		}

		if (e.key.length === 1 && !/[0-9]/.test(e.key)) {
			e.preventDefault();
		}
	};

	const totalValue = (): string => (value === null ? '0' : String(value));
</script>

<div class={['roll-controls', mode === SOURCE.PICK && 'roll-controls--hidden']}>
	{#if isDigital}
		<div class="roll-controls__display">
			<span
				class={['roll-controls__die', value === null && 'roll-controls__die--empty', stickyDie && value !== null && 'roll-controls__die--placeholder']}
			>
				{totalValue()}
			</span>
		</div>

		<button
			type="button"
			class={['roll-controls__btn', !stickyLabel && value !== null && 'roll-controls__btn--reroll']}
			{disabled}
			onclick={onRoll}
		>
			<span class="roll-controls__btn-content">
				<Dices size={16} strokeWidth={2} />
				{stickyLabel || value === null ? 'Кинути' : 'Перекинути'}
			</span>
		</button>
	{:else}
		<input
			type="text"
			inputmode="numeric"
			class="roll-controls__input"
			placeholder={physicalPlaceholder}
			value={physicalInput}
			oninput={(e) => onPhysicalInput?.(e.currentTarget.value)}
			onkeydown={handlePhysicalKeydown}
			disabled={disabled}
		/>

		<button
			type="button"
			class="roll-controls__btn"
			disabled={disabled || !isPhysicalValid}
			onclick={() => onPhysicalConfirm?.()}
		>
			<span class="roll-controls__btn-content roll-controls__btn-content--tight">
				<ChevronsDown size={14} strokeWidth={2} />
				Записати
			</span>
		</button>
	{/if}
</div>

<style>
	.roll-controls {
		grid-area: 1 / 1;
		transition: opacity 0.2s ease;
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		flex-wrap: wrap;
	}

	.roll-controls--hidden {
		opacity: 0;
		pointer-events: none;
		position: absolute;
	}

	.roll-controls__display {
		display: flex;
		align-items: center;
	}

	.roll-controls__die,
	.roll-controls__input,
	.roll-controls__btn {
		font-family: var(--font-industrial);
	}

	.roll-controls__die {
		width: 2.25rem;
		height: 2.25rem;
		border: 1px solid var(--border);
		border-radius: 2px;
		font-weight: 700;
		font-size: var(--text-base);
		background: var(--card);
		color: var(--foreground);
		text-align: center;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: box-shadow 0.2s ease, border-color 0.2s ease, color 0.2s ease;
	}

	.roll-controls__die--empty {
		background: var(--secondary);
		border-style: dashed;
		opacity: 0.4;
	}

	.roll-controls__die--placeholder {
		background: var(--secondary);
		color: var(--muted-foreground);
		opacity: 0.55;
	}

	.roll-controls__input {
		width: 2.25rem;
		height: 2.25rem;
		border: 1px solid var(--border);
		border-radius: 2px;
		font-weight: 700;
		font-size: var(--text-base);
		background: var(--card);
		color: var(--foreground);
		caret-color: var(--gold-dim);
		text-align: center;
		transition: box-shadow 0.2s ease, border-color 0.2s ease;
		outline: none;
		padding: 0;
	}

	.roll-controls__input::placeholder {
		color: var(--muted-foreground);
		opacity: 0.5;
	}

	.roll-controls__input:focus {
		border-color: var(--gold);
	}

	.roll-controls__btn {
		position: relative;
		overflow: hidden;
		background: var(--bg-base);
		color: var(--brown-2);
		border: 1px solid var(--gold-dim);
		border-radius: 4px;
		cursor: pointer;
		font-size: 0.6875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		display: inline-flex;
		justify-content: center;
		align-items: center;
		width: 7.125rem;
		height: 2.25rem;
		transition: border-color 0.2s ease;
	}

	.roll-controls__btn::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--gradient-gold);
		opacity: 0.35;
		z-index: 0;
		transition: filter 0.2s ease;
	}

	.roll-controls__btn:hover:not(:disabled)::after {
		filter: brightness(1.2);
	}

	.roll-controls__btn:hover:not(:disabled) {
		border-color: var(--gold);
		box-shadow: inset 0 0 8px var(--warm-20);
	}

	.roll-controls__btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	/* Matches RollField's reroll state so d66 fields read and look the same as
	   the single-value fields once a roll has been made. */
	.roll-controls__btn--reroll {
		border: 1px solid var(--color-12);
		animation: none;
	}

	.roll-controls__btn--reroll::after {
		background: var(--gradient-23);
	}

	.roll-controls__btn--reroll:hover:not(:disabled) {
		border-color: var(--reroll-hover-border);
	}

	.roll-controls__btn--reroll:hover:not(:disabled)::after {
		filter: hue-rotate(170deg);
	}

	.roll-controls__btn-content {
		position: relative;
		z-index: 1;
		display: flex;
		gap: var(--space-sm);
		align-items: center;
		justify-content: center;
	}

	.roll-controls__btn-content--tight {
		gap: var(--space-xs);
	}
</style>