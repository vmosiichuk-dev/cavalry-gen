<script lang="ts">
	import type {
		ArmorFeature,
		EquipmentItem,
		EquipmentSpec,
		TableEntry,
		WeaponFeature,
	} from '@cavalry-gen/shared-types';
	import { ARMOR_FEATURES, EQUIPMENT_LABELS, WEAPON_FEATURES } from '@cavalry-gen/shared-types';
	import { X } from '@lucide/svelte';
	import { getTableEntry, lookupDiceRoll } from '$lib/utils/tables.js';

	const ARMOR_SUFFIX = 'обладунок';
	const WEAPONS_SUFFIX = 'озброєння';

	type ItemFeatures = {
		features: readonly (ArmorFeature | WeaponFeature)[];
		featureMap: Readonly<Record<string, string>>;
		suffix: string;
	};

	type Props = {
		item: EquipmentItem;
		index: number;
		table?: TableEntry[];
		onRemove?: (index: number) => void;
		carried?: boolean;
		onCarryToggle?: () => void;
	};

	let { item, index, table, onRemove, carried, onCarryToggle }: Props = $props();

	const itemName = $derived(item.name ?? '');
	const itemLabel = $derived(`${EQUIPMENT_LABELS[item.table]} / ${item.slots} СЛ`);
	const entry = $derived(
		table
			? getTableEntry(
					item,
					table,
					lookupDiceRoll as (table: TableEntry[], roll: number) => TableEntry | null | undefined
				)
			: null
	);

	const itemFeatures = $derived.by<ItemFeatures | null>(() => {
		const isArmor = item.table === 'armor';
		const isWeapons = item.table === 'weapons';

		if (!isArmor && !isWeapons) return null;
		if (!entry) return null;

		const featEntry = entry as { features?: readonly string[] };
		if (!featEntry.features?.length) return null;

		return isArmor
			? {
					features: featEntry.features as readonly ArmorFeature[],
					featureMap: ARMOR_FEATURES,
					suffix: ARMOR_SUFFIX,
				}
			: {
					features: featEntry.features as readonly WeaponFeature[],
					featureMap: WEAPON_FEATURES,
					suffix: WEAPONS_SUFFIX,
				};
	});

	const entrySpecsList = $derived(
		entry && 'specs' in entry ? ((entry.specs as EquipmentSpec[] | undefined) ?? []) : []
	);
</script>

{#snippet specRow({ label, value }: EquipmentSpec)}
	{#if value != null}
		<div class="gear-card__specs-row">
			<span class="gear-card__specs-label">{label}</span>
			<span class="gear-card__specs-line"></span>
			<span class="gear-card__specs-value">{value}</span>
		</div>
	{/if}
{/snippet}

{#snippet features({ features, featureMap, suffix }: ItemFeatures)}
	{@const descriptions = features.flatMap((f) => featureMap[f]?.split('\n') ?? [])}

	<div class="gear-card__features">
		<div class="gear-card__feature-block">
			<div class="gear-card__feature-title">
				{features.join(', ')}
				<span class="gear-card__feature-title-muted"> {suffix}</span>
			</div>

			{#each descriptions as description}
				<div class="gear-card__feature-desc">{description}</div>
			{/each}
		</div>
	</div>
{/snippet}

<div class="gear-card-wrap" data-type={item.table}>
	<div class="gear-card grain">
		<div class="gear-card__type">
			<div class="gear-card__type-main">
				<span class="gear-card__diamond"></span>
				<span class="gear-card__type-label">{itemLabel}</span>
			</div>

			<div class="gear-card__type-actions">
				{#if onCarryToggle}
					<label
						class={['gear-card__carry', carried && 'gear-card__carry--carried']}
						title={carried ? 'Екіпіровано' : 'Залишено'}
					>
						<input
							type="checkbox"
							checked={carried}
							onchange={onCarryToggle}
							aria-label={carried ? 'Предмет екіпіровано' : 'Предмет залишено'}
						/>
						<span class="gear-card__carry-label">{carried ? 'екіпіровано' : 'залишено'}</span>
					</label>
				{/if}

				{#if item.table !== 'baseline'}
					<button
						type="button"
						class="gear-card__remove"
						onclick={() => onRemove?.(index)}
						aria-label="Видалити"
					>
						<X size={12} strokeWidth={2.5} />
					</button>
				{/if}
			</div>
		</div>

		<div class="gear-card__name">{itemName}</div>

		{#if itemFeatures?.features.length}
			{@render features(itemFeatures)}
		{/if}

		{#if entry?.description}
			<div class="gear-card__description">{entry.description}</div>
		{/if}

		{#if entrySpecsList.length > 0}
			<div class="gear-card__specs">
				{#each entrySpecsList as spec}
					{@render specRow(spec)}
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.gear-card-wrap {
		width: 100%;
		--gear-accent: var(--brass);
		--gear-accent-dim: var(--brass-alpha);
	}

	.gear-card-wrap[data-type='gear'] {
		--gear-accent: var(--gear-cyan);
		--gear-accent-dim: var(--gear-cyan-alpha);
	}

	.gear-card-wrap[data-type='armor'] {
		--gear-accent: var(--gear-green);
		--gear-accent-dim: var(--gear-green-alpha);
	}

	.gear-card-wrap[data-type='weapons'] {
		--gear-accent: var(--gear-red);
		--gear-accent-dim: var(--gear-red-alpha);
	}

	.gear-card-wrap .grain::before {
		z-index: 49;
	}

	.gear-card {
		position: relative;
		display: flex;
		flex-direction: column;
		border-radius: 6px;
		overflow: hidden;
		min-height: auto;
		gap: var(--space-sm);
		padding: var(--space-sm) var(--space-lg) var(--space-md) var(--space-lg);
		border: 1px solid var(--gear-accent-dim);
		background: linear-gradient(
			160deg,
			var(--gear-accent-dim) 0%,
			var(--bg-base-95) 45%
		);
	}

	.gear-card__type {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
	}

	.gear-card__type-main {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.gear-card__type-actions {
		display: flex;
		align-items: center;
		gap: 1.75rem;
	}

	.gear-card__diamond {
		display: inline-block;
		width: 5px;
		height: 5px;
		background: var(--gear-accent);
		transform: rotate(45deg);
		flex-shrink: 0;
	}

	.gear-card__type-label,
	.gear-card__name,
	.gear-card__description,
	.gear-card__specs-label,
	.gear-card__specs-value,
	.gear-card__features {
		font-family: var(--font-mono);
	}

	.gear-card__type-label {
		font-size: 9px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--gear-accent);
	}

	.gear-card__name {
		font-size: 1.25rem;
		font-weight: 900;
		text-transform: uppercase;
		line-height: 1.1;
		letter-spacing: 0.02em;
		color: var(--foreground);
		overflow-wrap: break-word;
		text-wrap: balance;
	}

	.gear-card__description,
	.gear-card__specs {
		margin-top: var(--space-xs);
	}

	.gear-card__description {
		font-size: 10px;
		font-weight: 500;
		letter-spacing: 0.02em;
		color: var(--muted-foreground);
		line-height: 1.45;
	}

	.gear-card__specs {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.gear-card__specs-row {
		display: flex;
		align-items: baseline;
		gap: 8px;
	}

	.gear-card__specs-label {
		flex-shrink: 0;
		font-size: 9px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--muted-foreground);
		opacity: 0.8;
	}

	.gear-card__specs-line {
		flex: 1;
		min-width: 20px;
		border-bottom: 1px dotted var(--gear-accent-dim);
		height: 1px;
		align-self: center;
	}

	.gear-card__specs-value {
		flex-shrink: 0;
		font-size: 12px;
		font-weight: 700;
		color: var(--foreground);
		letter-spacing: 0.02em;
	}

	.gear-card__features {
		font-size: 11px;
		font-weight: 500;
	}

	.gear-card__feature-block {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		line-height: 1.35;
		border-bottom: 1px solid var(--gear-accent-dim);
		padding-bottom: 0.25rem;
	}

	.gear-card__feature-title {
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0;
		color: var(--foreground);
		display: block;
		border-bottom: 1px solid var(--gear-accent-dim);
		padding-bottom: 0.5rem;
		font-family: var(--font-sans);
		margin-top: -0.25rem;
	}

	.gear-card__feature-desc {
		color: var(--muted-foreground);
		text-wrap: nowrap;
	}

	.gear-card__remove {
		position: relative;
		background: transparent;
		border: none;
		padding: 0.5rem;
		margin-right: -0.5rem;
		color: oklch(0.7 0.02 80);
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: all 0.15s ease;
		opacity: 0.5;
		z-index: 3;
	}

	.gear-card__remove:hover {
		color: var(--rust);
		opacity: 1;
	}

	.gear-card-wrap[data-type='baseline'] .gear-card__remove {
		display: none;
	}

	.gear-card__carry {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		cursor: pointer;
		z-index: 3;
		font-family: var(--font-mono);
		font-size: 8px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 1px;
		white-space: nowrap;
		height: 1.125rem;
		padding: 0 0.5rem;
		border-radius: 4px;
		border: 1px solid var(--color-12);
		background: var(--bg-base);
		color: var(--muted-foreground);
		box-shadow: inset 0 0 6px var(--warm-15);
		transition: border-color 0.2s ease, box-shadow 0.2s ease;
		overflow: hidden;
		min-width: 5.2rem;
	}

	.gear-card__carry::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 4px;
		background: var(--gradient-gold);
		opacity: 0;
		transition: opacity 0.2s ease;
	}

	.gear-card__carry:hover {
		border-color: var(--gold-dim);
	}

	.gear-card__carry input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		cursor: pointer;
		margin: 0;
		z-index: 1;
	}

	.gear-card__carry--carried {
		border-color: var(--gold-dim);
		box-shadow: 0 0 12px var(--warm-35),
			inset 0 0 8px var(--warm-20);
		color: var(--cav-text);
	}

	.gear-card__carry--carried::after {
		opacity: 0.35;
	}

	.gear-card__carry--carried:hover {
		border-color: var(--gold);
	}

	.gear-card__carry-label {
		position: relative;
		white-space: nowrap;
		pointer-events: none;
		z-index: 1;
	}
</style>