<script lang="ts">
	import type { Source } from '@cavalry-gen/shared-types';
	import { SOURCE } from '@cavalry-gen/shared-types';
	import { ChevronDown } from '@lucide/svelte';
	import { Select } from 'bits-ui';
	import type { PickOption } from '$lib/components/ui/index.js';
	import ModeToggle from './ModeToggle.svelte';
	import RollControls from './RollControls.svelte';

	const EMPTY_VALUE = '__cavalry_pick_empty__';

	type Props = {
		mode: Source;
		value: number | null;
		disabled?: boolean;
		isDigital?: boolean;
		physicalInput?: string;
		isPhysicalValid?: boolean;
		pickOptions: PickOption[];
		pickPlaceholder?: string;
		physicalPlaceholder?: string;
		pickSticky?: string | null;
		onRoll: () => void;
		onPhysicalInput?: (val: string) => void;
		onPhysicalConfirm?: () => void;
		onPick: (value: string) => void;
		onModeChange: (mode: Source) => void;
	};

	let {
		mode,
		value,
		disabled = false,
		isDigital = true,
		physicalInput = '',
		isPhysicalValid = false,
		pickOptions,
		pickPlaceholder = 'Оберіть',
		physicalPlaceholder = '',
		pickSticky = null,
		onRoll,
		onPhysicalInput,
		onPhysicalConfirm,
		onPick,
		onModeChange,
	}: Props = $props();

	let selectedValue = $state<string>(EMPTY_VALUE);

	const handlePick = (raw: string) => {
		if (raw === EMPTY_VALUE) return;
		onPick(raw);
		selectedValue = EMPTY_VALUE;
	};
</script>

<div class="pick-n-roll-controls">
	<div class="pick-n-roll-controls__mode-area">
		<RollControls
			{mode}
			{value}
			{disabled}
			{physicalInput}
			{isPhysicalValid}
			{physicalPlaceholder}
			{isDigital}
			{onRoll}
			{onPhysicalInput}
			{onPhysicalConfirm}
			stickyDie
			stickyLabel
		/>

		<div class={['pick-n-roll-controls__surface', mode === SOURCE.ROLL && 'pick-n-roll-controls__surface--hidden']}>
			<Select.Root
				type="single"
				bind:value={selectedValue}
				onValueChange={handlePick}
				{disabled}
			>
				<Select.Trigger class="pick-n-roll-controls__select" aria-label={pickPlaceholder}>
					<Select.Value placeholder={pickPlaceholder}>
						{#snippet children({ placeholder })}
							<span
								class={[
									'pick-n-roll-controls__value',
									pickSticky ? 'pick-n-roll-controls__value--sticky' : ''
								]}
							>
								{pickSticky ?? placeholder}
							</span>
						{/snippet}
					</Select.Value>

					<span class="pick-n-roll-controls__chevron">
						<ChevronDown size={14} strokeWidth={2} />
					</span>
				</Select.Trigger>

				<Select.Portal to="body">
					<Select.Content class="pick-n-roll-controls__content" align="start" sideOffset={6}>
						<Select.Viewport class="pick-n-roll-controls__viewport">
							{#each pickOptions as option}
								<Select.Item
									value={option.value}
									label={option.label}
									class="pick-n-roll-controls__item"
								>
									{#snippet children({ selected })}
										<span
											class={[
												'pick-n-roll-controls__item-label',
												selected && 'pick-n-roll-controls__item-label--selected'
											]}
										>
											{option.label}
										</span>
									{/snippet}
								</Select.Item>
							{/each}
						</Select.Viewport>
					</Select.Content>
				</Select.Portal>
			</Select.Root>
		</div>
	</div>

	<ModeToggle
		pressed={mode === SOURCE.PICK}
		label="обрати вручну"
		onToggle={() => onModeChange(mode === SOURCE.ROLL ? SOURCE.PICK : SOURCE.ROLL)}
	/>
</div>

<style>
	.pick-n-roll-controls {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-sm);
		grid-template-rows: 2.625rem;
	}

	.pick-n-roll-controls__mode-area {
		display: grid;
		grid-template: 1fr / 1fr;
		position: relative;
		min-height: 2.5rem;
		align-items: center;
		min-width: 0;
		height: 100%;
	}

	.pick-n-roll-controls__surface {
		grid-area: 1 / 1;
		transition: opacity 0.2s ease;
		min-width: 0;
		height: 100%;
	}

	.pick-n-roll-controls__surface--hidden {
		opacity: 0;
		pointer-events: none;
		position: absolute;
	}

	:global(.pick-n-roll-controls__select) {
		display: inline-block;
		/*align-items: center;*/
		position: relative;
		width: 100%;
		height: 100%;
		min-width: 0;
		overflow: hidden;
		padding: var(--space-sm) 2.25rem var(--space-sm) var(--space-md);
		background: var(--card);
		color: var(--foreground);
		border: 1px solid var(--border);
		border-radius: 4px;
		font-family: inherit;
		font-size: var(--text-base);
		cursor: pointer;
		transition: border-color 0.15s ease;
		outline: none;
		max-height: 2.5rem;
		white-space: nowrap;
		text-overflow: ellipsis;
		text-align: left;
	}

	:global(.pick-n-roll-controls__select [data-bits-select-value]) {
		display: block;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.pick-n-roll-controls__chevron {
		position: absolute;
		right: var(--space-md);
		top: 50%;
		transform: translateY(-50%);
		pointer-events: none;
	}

	:global(.pick-n-roll-controls__select:hover) {
		border-color: oklch(0.72 0.05 78 / 0.5);
	}

	:global(.pick-n-roll-controls__select:focus-visible) {
		border-color: var(--gold);
		box-shadow: 0 0 0 1px var(--gold);
	}

	:global(.pick-n-roll-controls__select:disabled) {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.pick-n-roll-controls__value {
		display: inline;
		/*color: var(--muted-foreground);*/
		color: var(--foreground);
		opacity: 0.75;
	}

	.pick-n-roll-controls__value--sticky {
		/*color: var(--muted-foreground);*/
		color: var(--foreground);
		opacity: 0.9;
	}

	.pick-n-roll-controls__chevron :global(svg) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--muted-foreground);
		flex-shrink: 0;
	}

	:global(.pick-n-roll-controls__content) {
		z-index: 300;
		min-width: var(--bits-select-content-min-width, 12rem);
		background: oklch(0.2 0.01 70 / 0.98);
		border: 1px solid var(--border);
		border-radius: 6px;
		box-shadow: 0 8px 30px var(--black-50);
		overflow: hidden;
	}

	:global(.pick-n-roll-controls__viewport) {
		padding: var(--space-xs);
		max-height: 16rem;
	}

	:global(.pick-n-roll-controls__item) {
		display: flex;
		align-items: center;
		padding: var(--space-sm) var(--space-md);
		border-radius: 4px;
		cursor: pointer;
		font-size: var(--text-base);
		color: var(--foreground);
		outline: none;
	}

	:global(.pick-n-roll-controls__item[data-highlighted]),
	:global(.pick-n-roll-controls__item:hover) {
		background: oklch(0.72 0.05 78 / 0.18);
	}

	.pick-n-roll-controls__item-label--selected {
		color: var(--gold);
		font-weight: 600;
	}
</style>