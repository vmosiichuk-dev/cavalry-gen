<script lang="ts">
	import type { ChartColumn, ChartTick, FormationKey } from '@cavalry-gen/shared-types';
	import { FormationChartColumn } from '$lib/components/spectre/index.js';

	type Props = {
		columns: ChartColumn[];
		ticks: ChartTick[];
		activeKey: FormationKey | null;
		onselect: (key: FormationKey) => void;
	};

	const { columns, ticks, activeKey, onselect }: Props = $props();
</script>

<div class="formation-chart grain">
	<div class="formation-chart__header">
		<p class="formation-chart__subtitle">
			Частота прояву дару відносно населення Межі
		</p>
	</div>

	<div class="formation-chart__grid">
		<div class="formation-chart__y-axis">
			{#each ticks as tick}
				<span class="formation-chart__y-tick" style="bottom: {tick.pos}%">
					{tick.label}
				</span>
			{/each}

			<span class="formation-chart__y-tick" style="bottom: 0%">0%</span>
		</div>

		<div class="formation-chart__gridlines" aria-hidden="true">
			{#each ticks as tick}
				<div class="formation-chart__gridline" style="bottom: {tick.pos}%"></div>
			{/each}

			<div class="formation-chart__gridline formation-chart__gridline--baseline" style="bottom: 0%"></div>
		</div>

		{#each columns as column, index}
			<FormationChartColumn {column} {index} {activeKey} {onselect} />
		{/each}
	</div>
</div>

<style>
	.formation-chart {
		padding: var(--space-md);
		border: 1px solid var(--border);
		box-shadow: inset 0 0 20px oklch(0 0 0 / 0.3);
		border-radius: 6px;
		background: var(--bg-base-80);
		position: relative;
		z-index: 0;
	}

	.formation-chart__header {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
		margin-bottom: 2rem;
	}

	.formation-chart__subtitle {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--accent-foreground);
		text-align: center;
		font-weight: 600;
	}

	.formation-chart__grid {
		display: grid;
		grid-template-columns: 2.5rem repeat(4, 1fr);
		grid-template-rows: 212px auto;
		gap: 0 var(--space-sm);
		position: relative;
	}

	.formation-chart__y-axis {
		grid-column: 1;
		grid-row: 1;
		position: relative;
		padding-bottom: 2px;
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--muted-foreground);
		line-height: 1;
	}

	.formation-chart__y-tick {
		position: absolute;
		right: 0;
		transform: translateY(50%);
	}

	.formation-chart__gridlines {
		grid-column: 2 / -1;
		grid-row: 1;
		position: relative;
		height: 100%;
		pointer-events: none;
		z-index: 0;
	}

	.formation-chart__gridline {
		position: absolute;
		left: 0;
		right: 0;
		height: 1px;
		background: var(--border);
		opacity: 0.4;
	}

	.formation-chart__gridline--baseline {
		opacity: 0.8;
	}
</style>