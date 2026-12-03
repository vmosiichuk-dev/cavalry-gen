<script lang="ts">
	import { X } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/index.js';
	import { diceOverlay } from '$lib/stores/diceOverlay.svelte.js';

	type Props = {
		open: boolean;
		onClose: () => void;
	};

	let { open, onClose }: Props = $props();

	type DieType = 3 | 6 | 20 | 66;

	const DICE_TYPES: { value: DieType; label: string }[] = [
		{ value: 6, label: 'к6' },
		{ value: 20, label: 'к20' },
		{ value: 66, label: 'к66' },
		{ value: 3, label: 'к3' },
	];

	let selectedType = $state<DieType>(6);
	let count = $state(1);
	let results = $state<number[] | null>(null);
	let isRolling = $state(false);

	const MIN_COUNT = 1;
	/** Lower caps for the taller d20 / d66 dice keep the grid inside a 375px viewport. */
	const MAX_COUNT_BY_TYPE: Record<DieType, number> = {
		6: 12,
		20: 6,
		66: 4,
		3: 12,
	};

	const maxCount = $derived(MAX_COUNT_BY_TYPE[selectedType]);

	const adjustCount = (delta: number) => {
		count = Math.max(MIN_COUNT, Math.min(maxCount, count + delta));
	};

	const selectType = (type: DieType) => {
		selectedType = type;
		// Lower only — never raise, and don't remember a per-type count.
		// Read the table directly to avoid same-tick $derived ambiguity.
		count = Math.max(MIN_COUNT, Math.min(count, MAX_COUNT_BY_TYPE[type]));
		results = null;
	};

	const rollDie = (sides: DieType): number => {
		if (sides === 66) {
			const tens = Math.floor(Math.random() * 6) + 1;
			const ones = Math.floor(Math.random() * 6) + 1;
			return tens * 10 + ones;
		}
		return Math.floor(Math.random() * sides) + 1;
	};

	const roll = () => {
		if (isRolling) return;

		const dice = Array.from({ length: count }, () => ({
			sides: selectedType,
			target: rollDie(selectedType),
		}));

		results = null;
		isRolling = true;

		diceOverlay.play({
			dice,
			parallel: true,
			onComplete: () => {
				results = dice.map((d) => d.target);
				isRolling = false;
			},
			onDismiss: () => {
				isRolling = false;
			},
		});
	};
</script>

{#if open}
	<div class="dice-modal__overlay" role="dialog" aria-modal="true" aria-label="Кидок кісток">
		<div class="dice-modal__content">
			<div class="dice-modal__header">
				<h3 class="dice-modal__title">Кинути кістки</h3>
				<button type="button" class="dice-modal__close" onclick={onClose} aria-label="Закрити">
					<X size={18} strokeWidth={2} />
				</button>
			</div>

			<div class="dice-modal__body">
				<div class="dice-modal__section">
					<span class="dice-modal__label">Тип кістки</span>
					<div class="dice-modal__types">
						{#each DICE_TYPES as type}
							<button
								type="button"
								class={['dice-modal__type-btn', selectedType === type.value && 'dice-modal__type-btn--active']}
								disabled={isRolling}
								onclick={() => selectType(type.value)}
							>
								{type.label}
							</button>
						{/each}
					</div>
				</div>

				<div class="dice-modal__section">
					<span class="dice-modal__label">Кількість</span>
					<div class="dice-modal__count">
						<button
							type="button"
							class="dice-modal__count-btn"
							disabled={count <= MIN_COUNT}
							onclick={() => adjustCount(-1)}
						>
							−
						</button>
						<span class="dice-modal__count-value">{count}</span>
						<button
							type="button"
							class="dice-modal__count-btn"
							disabled={count >= maxCount}
							onclick={() => adjustCount(1)}
						>
							+
						</button>
					</div>
				</div>

				<div class="dice-modal__preview">
					<span class="dice-modal__preview-label">Вибрано</span>
					<span class="dice-modal__preview-value">
						{count} × {DICE_TYPES.find((t) => t.value === selectedType)?.label}
					</span>
				</div>

				<Button variant="primary" onclick={roll} disabled={isRolling}>
					Кинути
				</Button>

				{#if results}
					<div class="dice-modal__results">
						<span class="dice-modal__results-label">Результати</span>
						<div class="dice-modal__results-list">
							{#each results as result}
								<span class="dice-modal__result">{result}</span>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.dice-modal__overlay {
		position: fixed;
		inset: 0;
		background: oklch(0.1 0.008 70 / 0.85);
		backdrop-filter: blur(2px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 100;
		padding: var(--space-md);
	}

	.dice-modal__content {
		background: var(--card);
		border: 1px solid var(--border);
		border-radius: 6px;
		padding: var(--space-lg);
		max-width: 360px;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		box-shadow: 0 8px 24px var(--black-50);
	}

	.dice-modal__header {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.dice-modal__title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-lg);
		font-weight: 700;
		color: var(--gold);
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.dice-modal__close {
		background: transparent;
		border: none;
		padding: var(--space-xs);
		color: var(--muted-foreground);
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.dice-modal__close:hover {
		color: var(--gold);
	}

	.dice-modal__body {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.dice-modal__section {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.dice-modal__label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--muted-foreground);
	}

	.dice-modal__types {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--space-sm);
	}

	.dice-modal__type-btn {
		padding: var(--space-sm);
		background: var(--secondary);
		border: 1px solid var(--border);
		border-radius: 4px;
		color: var(--foreground);
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		font-weight: 700;
		cursor: pointer;
		transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
	}

	.dice-modal__type-btn:hover:not(:disabled) {
		border-color: var(--gold-dim);
	}

	.dice-modal__type-btn--active {
		background: var(--gold-15);
		border-color: var(--gold);
		color: var(--gold);
	}

	.dice-modal__type-btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.dice-modal__count {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-md);
	}

	.dice-modal__count-btn {
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 4px;
		border: 1px solid var(--border);
		background: var(--secondary);
		color: var(--foreground);
		font-family: var(--font-mono);
		font-size: var(--text-lg);
		cursor: pointer;
		transition: border-color 0.15s ease, color 0.15s ease;
	}

	.dice-modal__count-btn:hover:not(:disabled) {
		border-color: var(--gold);
		color: var(--gold);
	}

	.dice-modal__count-btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.dice-modal__count-value {
		min-width: 2.5rem;
		text-align: center;
		font-family: var(--font-sans);
		font-size: var(--text-xl);
		font-weight: 700;
		color: var(--gold);
	}

	.dice-modal__preview {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: var(--space-sm) var(--space-md);
		border: 1px solid var(--border);
		border-radius: 4px;
		background: var(--secondary);
	}

	.dice-modal__preview-label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--muted-foreground);
	}

	.dice-modal__preview-value {
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--foreground);
	}

	.dice-modal__results {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		align-items: center;
		padding-top: var(--space-sm);
		border-top: 1px solid var(--border);
	}

	.dice-modal__results-label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--muted-foreground);
	}

	.dice-modal__results-list {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-sm);
		justify-content: center;
	}

	.dice-modal__result {
		width: 2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background: oklch(0.74 0.1 78 / 0.15);
		border: 1px solid var(--gold);
		border-radius: 4px;
		font-family: var(--font-sans);
		font-size: var(--text-lg);
		font-weight: 700;
		color: var(--gold);
	}
</style>
