<script lang="ts">
	import type { Source } from '@cavalry-gen/shared-types';
	import { SOURCE } from '@cavalry-gen/shared-types';

	type Props = {
		mode: Source;
		onModeChange: (mode: Source) => void;
		label?: string;
	};

	let { mode, onModeChange, label = 'Обрати вручну' }: Props = $props();
</script>

<button
	type="button"
	class="mode-bar"
	aria-pressed={mode === SOURCE.PICK}
	aria-label="Перемкнути режим кидка"
	onclick={() => onModeChange(mode === SOURCE.ROLL ? SOURCE.PICK : SOURCE.ROLL)}
>
	<span class="mode-bar__fill"></span>
	<span class="mode-bar__ticks" aria-hidden="true"></span>
	<span class="mode-bar__label">{label}</span>
</button>

<style>
	.mode-bar {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 6.5rem;
		height: 1.5rem;
		padding: 0 0.5rem;
		border: 1px solid var(--cav-text-muted);
		border-radius: 2px;
		background: var(--background);
		cursor: pointer;
		overflow: hidden;
		font-family: var(--font-mono);
		font-size: 9px;
		letter-spacing: 0.08em;
		line-height: 1;
		transition: border-color 0.2s ease;
	}

	.mode-bar__fill {
		position: absolute;
		inset: 0;
		width: 0%;
		background: var(--gradient-6);
		transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1);
		pointer-events: none;
	}

	.mode-bar[aria-pressed='true'] .mode-bar__fill {
		width: 100%;
	}

	.mode-bar__ticks {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: repeating-linear-gradient(
			270deg,
			var(--gear-umber-alpha),
			var(--gear-stone-alpha) 10px,
			var(--bar-tick-dark) 1px,
			var(--bar-tick-light) 12px
		);
		mix-blend-mode: overlay;
		opacity: 0.9;
	}

	.mode-bar__label {
		position: relative;
		z-index: 2;
		font-family: var(--font-mono);
		font-size: 10px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
		user-select: none;
		transition: color 0.2s ease, text-shadow 0.2s ease;
	}

	.mode-bar[aria-pressed='true'] .mode-bar__label {
		color: var(--gold);
		text-shadow: 0 0 8px var(--gold-40);
	}

	.mode-bar:hover {
		border-color: var(--gold);
	}
</style>