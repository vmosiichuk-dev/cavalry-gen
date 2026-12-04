<script lang="ts">
	import { Dices, Plus } from '@lucide/svelte';
	import type { Component } from 'svelte';

	const HOVERED_HALF = {
		TOP: 'top',
		BOTTOM: 'bottom',
		NULL: null,
	} as const;

	const ACTION_TEXT = {
		FORGE_SPECTRE: 'Викувати спектра',
		RECRUIT_SPECTRE: 'Найняти спектра',
	} as const;

	type Props = {
		onRecruitRandom: () => void;
		recruiting?: boolean;
	};

	type SlotHalfContentProps = {
		actionText: (typeof ACTION_TEXT)[keyof typeof ACTION_TEXT];
		order?: 1 | -1;
		Icon: Component;
	};

	let { onRecruitRandom, recruiting = false }: Props = $props();
	let hoveredHalf = $state<(typeof HOVERED_HALF)[keyof typeof HOVERED_HALF]>(null);
</script>

{#snippet slotHalfContent({ actionText, order = 1, Icon }: SlotHalfContentProps)}
	<span class="slot-half__content">
		<span class="slot-hex">
			<span class="slot-hex__inner">
				<Icon size={20} />
			</span>
		</span>

		<span class={['slot-half__label', order === -1 && 'slot-half__label--reversed']}>
			{actionText}
		</span>
	</span>
{/snippet}

<div
	class={[
		'slot-tile',
		recruiting && 'slot-tile--recruiting',
		hoveredHalf === 'top' && 'slot-tile--hover-top',
		hoveredHalf === 'bottom' && 'slot-tile--hover-bottom',
	]}
>
	<svg class="slot-tile__diagonal" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
		<line x1="100" y1="0" x2="0" y2="100" />
	</svg>

	<a
		href="/spectres/generator"
		class={[
			'slot-half',
			'slot-half--top',
			hoveredHalf === 'top' && 'scanlines',
			recruiting && 'slot-half--disabled',
		]}
		tabindex={recruiting ? -1 : 0}
		aria-label={ACTION_TEXT.FORGE_SPECTRE}
		onpointerenter={() => hoveredHalf = 'top'}
		onpointerleave={() => hoveredHalf = null}
	>
		{@render slotHalfContent({
			actionText: ACTION_TEXT.FORGE_SPECTRE,
			Icon: Plus
		})}
	</a>

	<button
		type="button"
		class={['slot-half', 'slot-half--bottom', hoveredHalf === 'bottom' && 'scanlines']}
		disabled={recruiting}
		onclick={onRecruitRandom}
		aria-label={ACTION_TEXT.RECRUIT_SPECTRE}
		onpointerenter={() => hoveredHalf = 'bottom'}
		onpointerleave={() => hoveredHalf = null}
	>
		{@render slotHalfContent({
			actionText: ACTION_TEXT.RECRUIT_SPECTRE,
			order: -1,
			Icon: Dices
		})}
	</button>
</div>

<style>
	.slot-tile {
		position: relative;
		min-height: 14rem;
		border-radius: var(--radius-sm);
		border: 1px dashed var(--border);
		background: oklch(0.205 0.009 68 / 0.3);
		overflow: hidden;
		transition:
			border-top-color 0.2s ease,
			border-right-color 0.2s ease,
			border-bottom-color 0.2s ease,
			border-left-color 0.2s ease;
	}

	.slot-tile--hover-top {
		border-top-color: var(--gold-72-50);
		border-left-color: var(--gold-72-50);
	}

	.slot-tile--hover-bottom {
		border-right-color: var(--gold-72-50);
		border-bottom-color: var(--gold-72-50);
	}

	.slot-tile--recruiting {
		border-color: var(--gold-72-30);
	}

	.slot-tile__diagonal {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 2;
	}

	/* DO NOT CHANGE –– START */
	.slot-tile__diagonal line {
		stroke: var(--border);
		stroke-width: 0.5px;
		transition: stroke 0.2s ease;
		stroke-dasharray: 1px;
	}
	/* DO NOT CHANGE –– END */

	.slot-tile--hover-top .slot-tile__diagonal line,
	.slot-tile--hover-bottom .slot-tile__diagonal line {
		stroke: var(--gold-72-50);
	}

	.slot-half {
		position: absolute;
		inset: 0;
		border: none;
		background: transparent;
		cursor: pointer;
		color: inherit;
		text-decoration: none;
		transition: background 0.2s ease;
	}

	.slot-half:hover,
	.slot-half:active {
		background: oklch(0.205 0.009 68 / 0.5);
	}

	.slot-half:disabled,
	.slot-half--disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.slot-half--top {
		clip-path: polygon(0 0, 100% 0, 0 100%);
	}

	.slot-half--bottom {
		clip-path: polygon(100% 0, 100% 100%, 0 100%);
	}

	.slot-half__content {
		position: absolute;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-sm);
	}

	/*
	Old positioning: empirical offsets that depend on tile aspect ratio.
	Kept for reference in case the new centroid-based approach needs reverting.

	.slot-half--top .slot-half__content {
		top: 33%;
		left: 25%;
		transform: translate(-50%, -50%);
	}

	.slot-half--bottom .slot-half__content {
		top: 67%;
		left: 75%;
		transform: translate(-50%, -50%);
	}
	*/

	.slot-half--top .slot-half__content {
		top: 33.33%;
		left: 33.33%;
		transform: translate(calc(-50% - 2rem), -50%);
	}

	.slot-half--bottom .slot-half__content {
		top: 66.67%;
		left: 66.67%;
		transform: translate(calc(-50% + 2rem), -50%);
	}

	.slot-hex {
		display: flex;
		width: 3.5rem;
		height: 3rem;
		clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
		background: var(--gold);
		padding: 1px;
		transition: background 0.2s ease;
	}

	.slot-hex__inner {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
		background: var(--secondary);
		color: var(--gold);
		transition: background 0.2s ease;
	}

	.slot-half:hover .slot-hex,
	.slot-half:active .slot-hex {
		background: oklch(0.82 0.12 84);
	}

	.slot-half__label {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--foreground);
		text-align: center;
		max-width: 8rem;
	}

	.slot-half__label--reversed {
		order: -1;
	}
</style>
