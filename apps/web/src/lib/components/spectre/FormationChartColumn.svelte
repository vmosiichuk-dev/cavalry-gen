<script lang="ts">
	import type { ChartColumn, FormationKey } from '@cavalry-gen/shared-types';
	import { FORMATION_SHORT_LABELS } from '$lib/constants/spectre.js';

	type Props = {
		column: ChartColumn;
		index: number;
		activeKey: FormationKey | null;
		onselect: (key: FormationKey) => void;
	};

	const { column, index, activeKey, onselect }: Props = $props();
</script>

<div class="formation-chart__column-grid" style="grid-column: {index + 2}">
	<button
		type="button"
		class={[
			'formation-chart__column',
			activeKey === column.key && 'formation-chart__column--active'
		]}
		aria-pressed={activeKey === column.key}
		aria-label={column.name}
		onclick={() => onselect(column.key)}
	>
		<div class="formation-chart__track" style="height: {column.barHeight}%" aria-hidden="true">
			<div class="formation-chart__fill"></div>
		</div>

		{#if column.whiskerHeight > 0.5}
			<div
				class="formation-chart__whisker"
				style="bottom: {column.whiskerBottom}%; height: {column.whiskerHeight}%"
				aria-hidden="true"
			>
				<span class="formation-chart__cap formation-chart__cap--top"></span>
				<span class="formation-chart__cap formation-chart__cap--bottom"></span>
			</div>
		{/if}
	</button>

	<span
		class={[
			'formation-chart__label',
			activeKey === column.key && 'formation-chart__label--active'
		]}
		aria-hidden="true"
	>
		{FORMATION_SHORT_LABELS[column.key]}
	</span>
</div>

<style>
	.formation-chart__column-grid {
		grid-row: 1 / -1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		gap: var(--space-xs);
		position: relative;
		z-index: 1;
	}

	.formation-chart__column {
		width: 100%;
		height: 212px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		padding: 0;
		background: none;
		border: none;
		cursor: pointer;
		gap: 0;
		position: relative;
		z-index: 1;
		transition: filter 0.2s ease;
		bottom: 1px;
	}

	.formation-chart__label {
		text-align: center;
		font-size: 9px;
		font-family: var(--font-mono);
		color: var(--muted-foreground);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		transition: color 0.2s ease;
	}

	.formation-chart__label--active {
		color: var(--gold);
		font-weight: 700;
		text-shadow: 0 0 6px oklch(0.65 0.08 85 / 0.4);
	}

	.formation-chart__column:hover {
		filter: brightness(1.1);
	}

	.formation-chart__column:not(.formation-chart__column--active):hover .formation-chart__track {
		filter: hue-rotate(170deg);
	}

	.formation-chart__column--active .formation-chart__fill {
		background: var(--gradient-gold);
		filter: brightness(1.2);
		box-shadow: 0 0 12px var(--warm-35), inset 0 0 8px var(--warm-20);
	}

	.formation-chart__column--active .formation-chart__track {
		border-color: var(--gold-dim);
	}

	.formation-chart__track {
		width: 100%;
		display: flex;
		align-items: flex-end;
		border: 1px solid var(--color-12);
		border-bottom: none;
		background: var(--bg-base);
		position: relative;
		z-index: 1;
	}

	.formation-chart__fill {
		width: 100%;
		height: 100%;
		background: var(--gradient-23);
		opacity: 0.35;
		transition: filter 0.2s ease;
	}

	.formation-chart__whisker {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		width: 2px;
		z-index: 2;
		pointer-events: none;
	}

	.formation-chart__whisker::before {
		content: '';
		position: absolute;
		inset: 0;
		width: 2px;
		background: var(--foreground);
		opacity: 0.35;
	}

	.formation-chart__cap {
		display: block;
		width: 10px;
		height: 2px;
		background: var(--foreground);
		opacity: 0.5;
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
	}

	.formation-chart__cap--top {
		top: 0;
	}

	.formation-chart__cap--bottom {
		bottom: 0;
	}
</style>