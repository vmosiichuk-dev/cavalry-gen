<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		badge?: string;
		subtitle?: string;
		wide?: boolean;
		children?: Snippet;
	};

	let { title, badge, subtitle, wide = false, children }: Props = $props();
</script>

<div class={['stat-card grain', wide && 'stat-card--wide']}>
	<div class="stat-card__content">
		<div class="stat-card__header">
			<div class="stat-card__titles">
				<div class="stat-card__title-row">
					<span class="stat-card__diamond"></span>
					<span class="stat-card__title">{title}</span>
				</div>
				{#if subtitle}
					<span class="stat-card__subtitle">{subtitle}</span>
				{/if}
			</div>
			{#if badge}
				<span class={['stat-card__badge', subtitle && 'stat-card__badge--warn']}>
					{badge}
				</span>
			{/if}
		</div>
		{#if children}
			<div class="stat-card__body">
				{@render children()}
			</div>
		{/if}
	</div>
</div>

<style>
	.stat-card {
		position: relative;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		padding: var(--space-sm);
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--bg-base-80);
	}

	.stat-card.grain::before {
		z-index: 1;
	}

	.stat-card--wide {
		grid-column: 1 / -1;
	}

	.stat-card__content {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.stat-card__header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--space-sm);
	}

	.stat-card__titles {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.stat-card__title-row {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.stat-card__diamond {
		display: inline-block;
		width: 5px;
		height: 5px;
		background: var(--gold-dim);
		transform: rotate(45deg);
		flex-shrink: 0;
	}

	.stat-card__title {
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--foreground);
		letter-spacing: 0.02em;
	}

	.stat-card__subtitle {
		font-family: var(--font-mono);
		font-size: 9px;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--rust);
	}

	.stat-card__badge {
		font-family: var(--font-mono);
		font-size: 10px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--gold-dim);
		border: 1px solid var(--gold-72-25);
		padding: 2px 6px;
		border-radius: 2px;
		background: oklch(0.72 0.1 78 / 0.06);
	}

	.stat-card__badge--warn {
		color: var(--rust);
		border-color: var(--rust-30);
		background: var(--rust-8);
	}

	.stat-card__body {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}
</style>
