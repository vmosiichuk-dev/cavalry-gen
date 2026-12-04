<script lang="ts">
	type Props = {
		title: string;
		description?: string;
		revealed?: boolean;
		preWrap?: boolean;
		skeletonWidths?: number[];
	};

	let {
		title,
		description,
		revealed = true,
		preWrap = false,
		skeletonWidths = [70, 100, 100, 60],
	}: Props = $props();
</script>

<div class="field-result">
	<div class={['field-result__text', !revealed && 'field-result__text--hidden']}>
		<h4 class="field-result__title">{title}</h4>

		{#if description}
			<p class={['field-result__description', preWrap && 'field-result__description--pre-wrap']}>
				{description}
			</p>
		{/if}
	</div>

	<div class={['field-result__skeleton', revealed && 'field-result__skeleton--hidden']}>
		{#each skeletonWidths as width, i}
			<div
				class={['field-result__skeleton-line', i === 0 && 'field-result__skeleton-line--title']}
				style="width: {width}%"
			></div>
		{/each}
	</div>
</div>

<style>
	.field-result {
		display: grid;
		grid-template: 1fr / 1fr;
		animation: field-result-fade-in-up 0.4s ease-out both;
	}

	.field-result__text,
	.field-result__skeleton {
		grid-area: 1 / 1;
		transition: opacity 0.2s ease;
	}

	.field-result__text--hidden,
	.field-result__skeleton--hidden {
		height: 0;
		opacity: 0;
		pointer-events: none;
	}

	.field-result__title {
		font-size: var(--text-lg);
		color: var(--gold);
	}

	.field-result__description {
		margin: var(--space-xs) 0 0 0;
		font-size: var(--text-sm);
		color: var(--muted-foreground);
	}

	.field-result__description--pre-wrap {
		white-space: pre-wrap;
	}

	.field-result__skeleton {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.field-result__skeleton-line {
		background: linear-gradient(90deg, var(--secondary) 25%, var(--border) 50%, var(--secondary) 75%);
		background-size: 200% 100%;
		animation: field-result-shimmer 1.5s ease-in-out infinite;
		border-radius: 2px;
		height: var(--text-sm);
	}

	.field-result__skeleton-line--title {
		height: var(--text-lg);
		margin: 0 0 var(--space-xs) 0;
	}

	@keyframes field-result-fade-in-up {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes field-result-shimmer {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}
</style>
