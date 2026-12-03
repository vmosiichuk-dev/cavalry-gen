<script lang="ts">
	import {
		EQUIPMENT_LABELS,
		EQUIPMENT_TABLES,
		MAIN_EQUIPMENT_TYPES,
		MAX_EQUIPMENT_ROLLS,
		type MainEquipmentType,
	} from '@cavalry-gen/shared-types';

	import { fade } from 'svelte/transition';
	import { PickNRollControls } from '$lib/components/dice/index.js';
	import { SlotBar, TabCard } from '$lib/components/ui/index.js';
	import { EquipmentStepForm } from '$lib/forms/equipmentStep.svelte.js';
	import { rollMode } from '$lib/stores/rollMode.svelte.js';
	import { spectre } from '$lib/stores/spectreStore.svelte.js';
	import EquipmentCard from './EquipmentCard.svelte';

	const EQUIPMENT_TABS = Object.values(MAIN_EQUIPMENT_TYPES).map((type) => ({
		id: type,
		label: EQUIPMENT_LABELS[type],
	}));

	const form = new EquipmentStepForm();

	// const pickPlaceholder = $derived(`Оберіть ${EQUIPMENT_LABELS[form.activeType].toLowerCase()}`);

	const baseline = EQUIPMENT_TABLES.baseline;
	const BASELINE_SLOTS = baseline.reduce((sum, item) => sum + item.slots, 0);
</script>

<div class="equipment">
	<h2>Спорядження</h2>

	<p class="equipment__hint equipment__hint--margin">
		Кожен Спектр має персональне екіпірування та носить базове спорядження Списа, таке як тактичний комунікатор та датапад.
	</p>

	<div class="baseline">
		<div class="baseline__header">
			<span class="baseline__title">Початкове екіпірування</span>
			<span class="baseline__sl">{BASELINE_SLOTS}◆</span>
		</div>

		<div class="equipment__grid">
			{#each EQUIPMENT_TABLES.baseline as item, index}
				<EquipmentCard
					{index}
					table={EQUIPMENT_TABLES.baseline}
					item={{
						source: 'chosen',
						table: 'baseline',
						name: item.name,
						slots: item.slots,
					}}
				/>
			{/each}
		</div>
	</div>

	<p class="equipment__hint">
		Визначте додаткові {MAX_EQUIPMENT_ROLLS} предметів екіпірування зробивши випадкові кидки на Обладунки (к6), Зброю (к6) чи Спорядження (к66) або оберіть предмети на свій розсуд.
	</p>

	<SlotBar
		capacity={spectre.capacity}
		totalSlots={spectre.totalSlots}
		label={`Місткість (СОМ ${spectre.build.stats?.som?.total ?? 0})`}
	/>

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

	{#if spectre.build.equipment && spectre.build.equipment.length > 0}
		<div class="baseline">
			<div class="baseline__header">
				<span class="baseline__title">Додаткове екіпірування</span>
				<span class="baseline__sl">{spectre.equipmentSlots}◆</span>
			</div>

			<div class="equipment__grid">
				{#each spectre.build.equipment as item, index}
					<div class="equipment__card-slot" in:fade={{ duration: 220 }}>
						<EquipmentCard
							{item}
							{index}
							table={EQUIPMENT_TABLES[item.table]}
							onRemove={(i) => form.remove(i)}
						/>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.equipment {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.equipment__hint {
		font-size: var(--text-md);
		color: var(--muted-foreground);
		text-wrap: balance;
	}

	.equipment__hint--margin {
		margin: -1rem 0 0;
	}

	.baseline__header {
		font-family: var(--font-industrial);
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
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
	}

	.baseline__title {
		color: var(--muted-foreground);
	}

	.baseline__sl {
		color: var(--gold-dim);
	}

	.equipment__grid {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}
</style>