<script lang="ts">
	import type { MainEquipmentType, SpectreBuild } from '@cavalry-gen/shared-types';
	import {
		EQUIPMENT_LABELS,
		EQUIPMENT_TABLES,
		MAIN_EQUIPMENT_TYPES,
	} from '@cavalry-gen/shared-types';
	import { ChevronDown, ChevronUp } from '@lucide/svelte';
	import { fade } from 'svelte/transition';
	import { PickNRollControls } from '$lib/components/dice/index.js';
	import { EquipmentCard } from '$lib/components/spectre/index.js';
	import { Panel, PanelHeader, SlotBar, TabCard } from '$lib/components/ui/index.js';
	import type { PlayTabController } from '$lib/controllers/playTab.svelte.js';
	import type { PlayEquipmentForm } from '$lib/forms/playEquipment.svelte.js';
	import { LL } from '$lib/i18n/index.svelte.js';
	import { alertStore } from '$lib/stores/alertStore.svelte.js';
	import { rollMode } from '$lib/stores/rollMode.svelte.js';

	type Props = {
		build: SpectreBuild;
		form: PlayEquipmentForm;
		controller: PlayTabController;
		standalone?: boolean;
	};

	let { build, form, controller, standalone = false }: Props = $props();

	let baselineOpen = $state(false);

	const EQUIPMENT_TABS = Object.values(MAIN_EQUIPMENT_TYPES).map((type) => ({
		id: type,
		label: EQUIPMENT_LABELS[type],
	}));

	const isCarried = (_item: { name?: string }, index: number): boolean =>
		(controller.playState.equipmentCarried ?? []).includes(String(index));

	const BASELINE_SLOTS = EQUIPMENT_TABLES.baseline.reduce((sum, item) => sum + item.slots, 0);

	const toggleBaseline = () => {
		baselineOpen = !baselineOpen;
	};

	const confirmRemove = async (index: number) => {
		const confirmed = await alertStore.ask(
			LL.play.removeEquipmentConfirmTitle,
			LL.play.removeEquipmentConfirmMessage,
			{ confirmLabel: 'Видалити', cancelLabel: 'Скасувати' }
		);
		if (confirmed) form.remove(index);
	};
</script>

<Panel {standalone}>
	<PanelHeader index="08" title="Спорядження" subtitle="Loadout / Slot Capacity" />
	<div class="play-equipment__body">
		<SlotBar
			capacity={controller.capacity}
			totalSlots={controller.totalSlots}
			label={`Місткість (СОМ ${build.stats?.som?.total ?? 0})`}
		/>

		<!-- Baseline (collapsible) -->
		<div class="baseline">
			<button
				type="button"
				class="baseline__header"
				onclick={toggleBaseline}
				aria-expanded={baselineOpen}
			>
				<div class="baseline__title-group">
					<span class="baseline__title">Початкове екіпірування</span>
					<span class="baseline__sl">
						<span class="baseline__diamond"></span>
						{BASELINE_SLOTS} СЛ
					</span>
				</div>
				{#if baselineOpen}
					<ChevronUp size={14} />
				{:else}
					<ChevronDown size={14} />
				{/if}
			</button>
			{#if baselineOpen}
				<div class="equipment__grid" transition:fade={{ duration: 220 }}>
				{#each EQUIPMENT_TABLES.baseline as entry, index}
					{@const item = {
						source: 'chosen' as const,
						table: 'baseline' as const,
						name: entry.name,
						slots: entry.slots,
					}}
					<EquipmentCard {item} {index} table={EQUIPMENT_TABLES.baseline} />
				{/each}
				</div>
			{/if}
		</div>

		<!-- Add controls always visible -->
		<TabCard
			tabs={EQUIPMENT_TABS}
			activeTab={form.activeType}
			onTabChange={(id) => form.setActiveType(id as MainEquipmentType)}
		>
			<PickNRollControls
				mode={form.currentState.mode}
				value={form.currentState.lastRoll}
				disabled={form.rollsRemaining <= 0 || form.isRolling}
				isDigital={rollMode.mode === 'digital'}
				physicalInput={form.currentState.input}
				isPhysicalValid={form.isPhysicalInputValid()}
				pickOptions={form.pickOptions}
				pickPlaceholder="Оберіть предмет"
				pickSticky={form.currentState.lastPickLabel}
				physicalPlaceholder={form.activeType === 'gear' ? 'к66' : 'к6'}
				onRoll={() => form.roll()}
				onPhysicalInput={(v) => (form.currentState.input = v)}
				onPhysicalConfirm={() => form.confirmPhysical()}
				onPick={(val) => form.pick(Number(val))}
				onModeChange={(m) => form.setMode(m)}
			/>
		</TabCard>

		<!-- Additional equipment always visible -->
		{#if build.equipment && build.equipment.length > 0}
			<div class="play-equipment__grid">
				{#each build.equipment as item, index}
					<EquipmentCard
						{item}
						{index}
						table={EQUIPMENT_TABLES[item.table]}
						carried={isCarried(item, index)}
						onCarryToggle={() => controller.toggleEquipmentCarried(index)}
						onRemove={(i) => confirmRemove(i)}
					/>
				{/each}
			</div>
		{:else}
			<p class="play-equipment__empty">Немає додаткового спорядження.</p>
		{/if}
	</div>
</Panel>

<style>
	.play-equipment__body {
		padding: var(--space-md);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.baseline {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.baseline__header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		padding: 0 0 var(--space-sm);
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--cav-border);
		cursor: pointer;
		font-family: var(--font-industrial);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
	}

	.baseline__header:hover {
		color: var(--gold);
	}

	.baseline__title {
		color: var(--muted-foreground);
	}

	.baseline__title-group {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	.baseline__sl {
		display: inline-flex;
		align-items: center;
		gap: var(--space-sm);
		color: var(--cav-text-muted);
	}

	.baseline__diamond {
		display: inline-block;
		width: 5px;
		height: 5px;
		background: var(--cav-text-muted);
		transform: rotate(45deg);
		flex-shrink: 0;
	}

	.equipment__grid {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		padding-top: var(--space-sm);
	}

	.play-equipment__grid {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.play-equipment__empty {
		margin: 0;
		color: var(--muted-foreground);
		font-family: var(--font-mono);
		font-size: var(--text-sm);
	}
</style>
