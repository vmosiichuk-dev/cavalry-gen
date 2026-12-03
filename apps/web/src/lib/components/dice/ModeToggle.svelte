<script lang="ts">
	type Props = {
		pressed: boolean;
		label?: string;
		onToggle: () => void;
	};

	let { pressed, label, onToggle }: Props = $props();
</script>

<div class="mode-toggle">
	{#if label}
		<span class="mode-toggle__label">{label}</span>
	{/if}
	<button
		type="button"
		class="mode-toggle__button"
		aria-pressed={pressed}
		aria-label="Перемкнути режим"
		onclick={onToggle}
	>
		<span class="mode-toggle__track">
			<span class="mode-toggle__knob"></span>
		</span>
	</button>
</div>

<style>
	.mode-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}

	.mode-toggle__label {
		font-family: var(--font-industrial);
		font-size: 9px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
		user-select: none;
		max-width: 2.2rem;
		line-height: 1.5;
	}

	.mode-toggle__button {
		border: none;
		background: none;
		padding: 0;
		cursor: pointer;
		line-height: 0;
	}

	.mode-toggle__track {
		display: inline-block;
		width: 2.5rem;
		height: 1.375rem;
		background: var(--bg-base);
		border: 1px solid var(--color-12);
		border-radius: 4px;
		position: relative;
		transition: border-color 0.2s ease, box-shadow 0.2s ease;
		box-shadow: inset 0 0 6px var(--warm-15);
	}

	.mode-toggle__track::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 4px;
		background: var(--gradient-gold);
		opacity: 0;
		transition: opacity 0.2s ease;
	}

	.mode-toggle__button[aria-pressed='true'] .mode-toggle__track {
		border-color: var(--gold-dim);
		box-shadow: 0 0 12px var(--warm-35), inset 0 0 8px var(--warm-20);
	}

	.mode-toggle__button[aria-pressed='true'] .mode-toggle__track::after {
		opacity: 0.35;
	}

	.mode-toggle__knob {
		display: block;
		width: 1rem;
		height: 1rem;
		background: var(--gradient-23);
		border-radius: 3px;
		position: absolute;
		top: 0.125rem;
		left: 0.125rem;
		transition: transform 0.2s ease, filter 0.2s ease;
		z-index: 1;
	}

	.mode-toggle__button[aria-pressed='true'] .mode-toggle__knob {
		transform: translateX(1.1rem);
		filter: contrast(1.85) sepia(0.7) brightness(0.85);
	}

	.mode-toggle__button:hover .mode-toggle__track {
		border-color: var(--gold-dim);
	}
</style>