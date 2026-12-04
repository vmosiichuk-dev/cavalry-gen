<script lang="ts">
	import { TriangleAlert } from '@lucide/svelte';
	import { computeOverload } from '$lib/utils/buildEntries.js';

	type Props = {
		capacity: number;
		totalSlots: number;
		label?: string;
		value?: string;
		onSegmentClick?: (index: number) => void;
		showOverload?: boolean;
		overloadMessage?: string;
	};

	let {
		capacity,
		totalSlots,
		label,
		value,
		onSegmentClick,
		showOverload = true,
		overloadMessage,
	}: Props = $props();

	const overcapacity = $derived(totalSlots > capacity);

	const getSlotBlockClasses = ({ i, cap, slots }: { i: number; cap: number; slots: number }) => {
		const overloadAmount = Math.max(0, slots - cap);
		const overCount = Math.min(overloadAmount, cap);
		const filledCount = slots <= cap ? slots : cap - overCount;

		return {
			filled: i < filledCount,
			over: i >= cap - overCount,
		};
	};
</script>

<div class="slot-bar">
	<div class="slot-bar__header">
		<span class="slot-bar__label">{label ?? 'Місткість'}</span>
		<span class={['slot-bar__value', overcapacity && 'slot-bar__value--overload']}>
			{value ?? `${totalSlots} / ${capacity} СЛ`}
		</span>
	</div>

	<div class="slot-bar__blocks">
		{#each Array.from({ length: capacity }) as _, i}
			{@const classes = getSlotBlockClasses({
				i,
				cap: capacity,
				slots: totalSlots,
			})}
			{@const blockClass = [
				'slot-bar__block',
				classes.filled && 'slot-bar__block--filled',
				classes.over && 'slot-bar__block--over',
				onSegmentClick && 'slot-bar__block--interactive',
			]}
			{#if onSegmentClick}
				<button
					type="button"
					class={blockClass}
					onclick={() => onSegmentClick(i + 1)}
					aria-label={String(i + 1)}
				></button>
			{:else}
				<span class={blockClass}></span>
			{/if}
		{/each}
	</div>

	{#if showOverload && overcapacity}
		<div class="slot-bar__overload clip-notch-wrap">
			<div class="slot-bar__overload-inner clip-notch">
				<TriangleAlert size={16} strokeWidth={2} />
				<span class="slot-bar__overload-text">
					{overloadMessage ?? `Навантаження // -${computeOverload(totalSlots - capacity)} до Мобільності (МОБ)`}
				</span>
			</div>
		</div>
	{/if}
</div>

<style>
	.slot-bar {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.slot-bar__header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-family: var(--font-industrial);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
	}

	.slot-bar__label {
		/*color: var(--muted-foreground);*/
		letter-spacing: 0.16em;
		color: var(--foreground);
		opacity: 0.9;
	}

	.slot-bar__value {
		color: var(--slot-bar-value-color, var(--gold));
	}

	.slot-bar__value--overload {
		color: var(--rust);
	}

	.slot-bar__blocks {
		display: flex;
		gap: 4px;
	}

	.slot-bar__block {
		position: relative;
		height: 1rem;
		flex: 1;
		padding: 1px;
		background: var(--slot-bar-border);
		clip-path: polygon(0 0, 100% 0, 100% 70%, calc(100% - 4px) 100%, 0 100%);
		transition:
			background 0.2s ease,
			opacity 0.2s ease,
			filter 0.2s ease;
	}

	.slot-bar__block::after {
		content: '';
		position: absolute;
		inset: 1px;
		background: var(--slot-bar-fill);
		clip-path: polygon(0 0, 100% 0, 100% 70%, calc(100% - 4px) 100%, 0 100%);
		transition: background 0.2s ease;
	}

	.slot-bar__block--filled {
		background: var(--gold);
		filter: drop-shadow(0 0 5px var(--slot-bar-filled-glow));
	}

	.slot-bar__block--filled::after {
		background: var(--brown-12);
	}

	.slot-bar__block--over {
		background: var(--slot-bar-over);
		filter: drop-shadow(0 0 5px var(--slot-bar-over-glow));
	}

	.slot-bar__block--over::after {
		background: var(--slot-bar-over-after);
	}

	.slot-bar__block--interactive {
		cursor: pointer;
		padding: 0;
	}

	.slot-bar__block--interactive:hover {
		opacity: 1;
	}

	.slot-bar__overload {
		color: var(--rust);
	}

	.slot-bar__overload-inner {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding-block: var(--space-sm);
		padding-inline: var(--space-md) var(--space-sm);
		background: var(--slot-bar-overload-bg);
		position: relative;
		overflow: hidden;
	}

	.slot-bar__overload-inner::after {
		content: '';
		position: absolute;
		inset: 0;
		opacity: 0.08;
		z-index: 0;
		pointer-events: none;
		background: linear-gradient(
			to bottom right,
			var(--slot-bar-overload-gradient-start),
			var(--slot-bar-overload-gradient-end)
		);
	}

	.slot-bar__overload :global(svg) {
		position: relative;
		z-index: 1;
		flex-shrink: 0;
	}

	.slot-bar__overload-text {
		position: relative;
		z-index: 1;
		font-family: var(--font-industrial);
		font-size: 10px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--rust);
	}
</style>
