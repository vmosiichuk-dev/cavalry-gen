<script lang="ts">
	import { RollField } from '$lib/components/dice/index.js';
	import { FormationChart } from '$lib/components/spectre/index.js';
	import { FieldResult, PickField } from '$lib/components/ui/index.js';
	import { FormationStepForm } from '$lib/forms/formationStep.svelte.js';

	const form = new FormationStepForm();
</script>

<div class="formation">
	<h2>Становлення</h2>

	<p class="formation__hint">
		Кожен тип становлення описує походження вашого дару, шляхи пробудження, особливу здібність та характерні патерни.
		<br>
		<br>
		Оберіть одне з чотирьох становлень на діаграмі.
	</p>

	<FormationChart
		columns={form.chartColumns}
		ticks={form.chartTicks}
		activeKey={form.activeKey}
		onselect={(formationKey) => form.selectFormation(formationKey)}
	/>

	{#if form.selectedFormation}
		{@const selected = form.selectedFormation}

		<div class="formation__details grain">
			<h3 class="formation__name">{selected.name}</h3>
			<p class="formation__desc">{selected.description}</p>
			<p class="formation__ability"><strong>Здібність:</strong> {selected.ability}</p>
			<p class="formation__signs"><strong>Ознаки:</strong> {selected.signs.join(', ')}</p>
		</div>

		<section class="formation__section">
			<RollField
				label="Шлях пробудження"
				value={form.path.value}
				onRoll={() => form.path.roll()}
				onOverride={(val) => {
					if (typeof val === 'number') form.path.overrideRoll(val);
				}}
				diceType="d3"
				mode={form.path.mode}
				onModeChange={(m) => form.path.setMode(m)}
				onRollingChange={(rolling) => form.path.setRolling(rolling)}
				onDismiss={() => form.path.dismiss()}
			>
				{#snippet pick()}
					<PickField
						placeholder="Оберіть шлях"
						value={form.path.pickValue}
						options={selected.paths.map((path, i) => ({
							value: String(i),
							label: path.name,
						}))}
						onSelect={(raw) => form.path.selectPick(Number(raw))}
					/>
				{/snippet}

				{#if form.pathResult}
					<FieldResult
						revealed={form.path.revealed}
						title={form.pathResult.name}
						description={form.pathResult.description}
						skeletonWidths={[70, 100, 80]}
					/>
				{/if}
			</RollField>
		</section>
	{/if}
</div>

<style>
	.formation {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.formation__hint {
		font-size: var(--text-md);
		color: var(--muted-foreground);
		margin: -1rem 0 0;
		text-wrap: balance;
	}

	.formation__details {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		padding: var(--space-md);
		border: 1px solid var(--border);
		border-radius: 6px;
		position: relative;
		z-index: 0;
		background: var(--bg-base-80);
	}

	.formation__name {
		margin: 0;
		font-size: var(--text-lg);
		font-weight: 700;
		color: var(--gold);
		font-family: var(--font-sans);
	}

	.formation__desc {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--muted-foreground);
	}

	.formation__ability {
		margin: 0;
		font-size: var(--text-sm);
	}

	.formation__signs {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--muted-foreground);
	}

	.formation__section {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}
</style>