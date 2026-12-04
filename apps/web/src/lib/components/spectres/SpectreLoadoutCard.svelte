<script lang="ts">
	import type { SavedSpectre } from '@cavalry-gen/shared-types';
	import { EQUIPMENT_TABLES } from '@cavalry-gen/shared-types';
	import { SlotBar } from '$lib/components/ui/index.js';
	import { computeOverload, getCapacity } from '$lib/utils/buildEntries.js';

	type Props = {
		spectre: SavedSpectre;
		showBaseline?: boolean;
		showEquipment?: boolean;
	};

	let { spectre, showBaseline = false, showEquipment = true }: Props = $props();

	const BASELINE_SLOTS = EQUIPMENT_TABLES.baseline.reduce((sum, item) => sum + item.slots, 0);
	const baselineItems = EQUIPMENT_TABLES.baseline;

	const stats = $derived({
		som: spectre.build.stats?.som?.total ?? 0,
		mot: spectre.build.stats?.mot?.total ?? 0,
		koh: spectre.build.stats?.koh?.total ?? 0,
		tsil: spectre.build.stats?.tsil?.total ?? 0,
	});

	const stk = $derived(6 + stats.som);
	const mob = $derived(13 + stats.mot);
	const alostasisMax = $derived(stats.tsil + 1);
	const capacity = $derived(getCapacity(stats.som));
	const equipmentSlots = $derived(
		(spectre.build.equipment ?? []).reduce((sum, item) => sum + (item.slots ?? 1), 0)
	);
	const totalSlots = $derived(BASELINE_SLOTS + equipmentSlots);
	const overload = $derived(computeOverload(totalSlots - capacity));
	const mobPenalty = $derived(overload);
</script>

<article class="loadout-card grain">
	<h3 class="loadout-card__title">Тактична інформація</h3>
	<div class="loadout-card__stats">
		<div class="loadout-card__stat">
			<span class="loadout-card__stat-value clip-notch-wrap grain">
				<span class="loadout-card__stat-value-inner clip-notch">
					<span class="loadout-card__stat-label">СТК</span>
					<span class="loadout-card__stat-number">{stk}</span>
				</span>
			</span>
		</div>
		<div class="loadout-card__stat">
			<span class={['loadout-card__stat-value clip-notch-wrap grain', mobPenalty > 0 && 'clip-notch-wrap--penalty']}>
				<span class="loadout-card__stat-value-inner clip-notch">
					<span class="loadout-card__stat-label">МОБ</span>
					<span class="loadout-card__stat-number">
						{mob}{#if mobPenalty > 0}<span class="loadout-card__penalty">-{mobPenalty}</span>{/if}
					</span>
				</span>
			</span>
		</div>
		<div class="loadout-card__stat">
			<span class="loadout-card__stat-value clip-notch-wrap grain">
				<span class="loadout-card__stat-value-inner clip-notch">
					<span class="loadout-card__stat-label">АЛОСТАЗ</span>
					<span class="loadout-card__stat-number">{alostasisMax}</span>
				</span>
			</span>
		</div>
	</div>

	<SlotBar {capacity} {totalSlots} label="Місткість" />

	{#if showBaseline}
		<div class="loadout-card__equipment">
			<span class="loadout-card__section-label">Початкове екіпірування</span>
			{#each baselineItems as item}
				<div class="loadout-card__item">
					<span class="loadout-card__item-name">{item.name}</span>
					<span class="loadout-card__item-slots">{item.slots}◆</span>
				</div>
			{/each}
		</div>
	{/if}

	{#if showEquipment}
		<div class="loadout-card__equipment">
			<span class="loadout-card__section-label">Спорядження</span>
			{#each spectre.build.equipment ?? [] as item}
				<div class="loadout-card__item">
					<span class="loadout-card__item-name">{item.name ?? item.table}</span>
					<span class="loadout-card__item-slots">{item.slots}◆</span>
				</div>
			{:else}
				<div class="loadout-card__item loadout-card__item--empty">
					<span>—</span>
				</div>
			{/each}
		</div>
	{/if}
</article>

<style>
	.loadout-card {
		position: relative;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		padding: var(--space-md);
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--bg-base-80);
	}

	.loadout-card.grain::before {
		z-index: 1;
	}

	.loadout-card > * {
		position: relative;
		z-index: 2;
	}

	.loadout-card__title {
		font-family: var(--font-sans);
		font-size: var(--text-lg);
		font-weight: 700;
		margin: 0;
		color: var(--gold);
		line-height: 1.2;
	}

	.loadout-card__stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-sm);
	}

	.loadout-card__stat {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.loadout-card__stat-value {
		display: inline-flex;
		background: var(--gold-72-50);
		padding: 1px;
		flex-shrink: 0;
		width: 100%;
	}

	.loadout-card__stat-value-inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.125rem;
		background: var(--bg-umber);
		padding: 0.75rem 0;
		min-width: 3rem;
	}

	.loadout-card__stat-label {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--gold-dim);
	}

	.loadout-card__stat-number {
		font-family: var(--font-sans);
		font-size: var(--text-xl);
		font-weight: 700;
		line-height: 1;
		letter-spacing: 1px;
		color: var(--gold-dim);
	}

	.clip-notch-wrap--penalty {
		background: var(--rust-50);
	}

	.clip-notch-wrap--penalty .loadout-card__stat-number {
		color: var(--rust);
	}

	.loadout-card__penalty {
		font-size: 9px;
		margin-left: 1px;
	}

	.loadout-card__equipment {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.loadout-card__section-label {
		font-family: var(--font-industrial);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--muted-foreground);
	}

	.loadout-card__item {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--space-sm);
		padding: var(--space-xs) 0;
		border-bottom: 1px solid var(--border);
	}

	.loadout-card__item:last-child {
		border-bottom: none;
	}

	.loadout-card__item--empty {
		color: var(--muted-foreground);
	}

	.loadout-card__item-name {
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		color: var(--foreground);
		overflow-wrap: break-word;
	}

	.loadout-card__item-slots {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--gold);
		flex-shrink: 0;
	}
</style>
