<script lang="ts" generics="T">
	import type { EmblaCarouselType, EmblaOptionsType } from 'embla-carousel';
	import emblaCarousel from 'embla-carousel-svelte';
	import type { Snippet } from 'svelte';

	type Props = {
		items: readonly T[];
		initialIndex?: number;
		onChange: (item: T, index: number) => void;
		slide: Snippet<[item: T, index: number]>;
	};

	let { items, initialIndex = 0, onChange, slide }: Props = $props();

	let emblaApi = $state<EmblaCarouselType | undefined>(undefined);
	// TODO: state_referenced_locally — selectedIndex captures initial value only; revisit reactivity (user will check later)
	let selectedIndex = $state(initialIndex);

	const THROTTLE_MS = 300;
	let lastClickTime = 0;

	const options: EmblaOptionsType = $derived({
		loop: true,
		align: 'center',
		startIndex: initialIndex,
	});

	const plugins: never[] = [];

	$effect(() => {
		selectedIndex = initialIndex;
		emblaApi?.scrollTo(initialIndex, true);
	});

	const onInit = (event: CustomEvent<EmblaCarouselType>) => {
		emblaApi = event.detail;
		emblaApi.on('select', onSelect);
	};

	const onSelect = () => {
		if (!emblaApi) return;
		selectedIndex = emblaApi.selectedScrollSnap();
		onChange(items[selectedIndex], selectedIndex);
	};

	const throttled = (action: () => void) => {
		const now = Date.now();
		if (now - lastClickTime < THROTTLE_MS) return;
		lastClickTime = now;
		action();
	};

	const scrollPrev = () => throttled(() => emblaApi?.scrollPrev());
	const scrollNext = () => throttled(() => emblaApi?.scrollNext());
</script>

<div class="carousel">
	<div
		class="carousel__viewport"
		use:emblaCarousel={{ options, plugins }}
		onemblaInit={onInit}
	>
		<div class="carousel__track">
			{#each items as item, i}
				<div
					class={['carousel__slide', selectedIndex === i && 'carousel__slide--selected']}
				>
					{@render slide(item, i)}
				</div>
			{/each}
		</div>
	</div>

	<div class="carousel__controls">
		<button
			type="button"
			class="carousel__arrow"
			aria-label="Попередній"
			onclick={scrollPrev}
			disabled={items.length <= 1}
		>
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="m15 18-6-6 6-6" />
			</svg>
		</button>

		<span class="carousel__counter">
			{selectedIndex + 1} / {items.length}
		</span>

		<button
			type="button"
			class="carousel__arrow"
			aria-label="Наступний"
			onclick={scrollNext}
			disabled={items.length <= 1}
		>
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="m9 18 6-6-6-6" />
			</svg>
		</button>
	</div>
</div>

<style>
	.carousel {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		margin-inline: calc(var(--space-md) * -1);
	}

	.carousel__viewport {
		overflow: hidden;
		position: relative;
		touch-action: pan-y pinch-zoom;
		user-select: none;
		-webkit-user-select: none;
		cursor: grab;
	}

	.carousel__viewport:active {
		cursor: grabbing;
	}

	.carousel__track {
		display: flex;
	}

	.carousel__slide {
		flex: 0 0 80%;
		min-width: 0;
		position: relative;
		padding: 0;
		background: transparent;
		border: 2px solid var(--border);
		border-radius: 2px;
		cursor: pointer;
		overflow: hidden;
		transition: border-color 0.15s ease;
		margin-right: var(--space-sm);
	}

	.carousel__slide:hover {
		border-color: var(--gold-72-50);
	}

	.carousel__slide--selected {
		border-color: var(--gold);
		box-shadow: 0 0 0 1px var(--gold), 0 0 18px var(--gold-35);
	}

	.carousel__slide > :global(img) {
		filter: saturate(0.85);
		transition: filter 0.15s ease;
	}

	.carousel__slide:hover > :global(img) {
		filter: saturate(1);
	}

	.carousel__controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 var(--space-xs);
	}

	.carousel__arrow {
		background: transparent;
		border: none;
		padding: var(--space-xs);
		color: var(--muted-foreground);
		cursor: pointer;
		transition: color 0.15s ease;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.carousel__arrow:hover:not(:disabled) {
		color: var(--gold);
	}

	.carousel__arrow:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.carousel__counter {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--muted-foreground);
		letter-spacing: 0.05em;
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.carousel__slide {
			flex: 0 0 calc((100% - 2 * var(--space-sm)) / 3);
		}
	}
	*/
</style>
