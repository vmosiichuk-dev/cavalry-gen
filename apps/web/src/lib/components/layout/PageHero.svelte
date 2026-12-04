<script lang="ts">
	import type { Snippet } from 'svelte';
	import { AstrolabePair, Kicker } from '$lib/components/ui/index.js';

	type Props = {
		title?: string;
		statusMain: string;
		statusActive: string;
		kickerText: string;
		kickerMaxCharacters: number;
		description: string;
		titleSnippet?: Snippet;
		metaSnippet?: Snippet;
		actionSnippet?: Snippet;
	};

	let {
		title,
		statusMain,
		statusActive,
		kickerText,
		kickerMaxCharacters,
		description,
		titleSnippet,
		metaSnippet,
		actionSnippet,
	}: Props = $props();
</script>

<section class="page-hero grain scanlines">
	<AstrolabePair />

	<div class="page-hero__texture" aria-hidden="true"></div>

	<div class="page-hero__content">
		<Kicker text={kickerText} maxCharacters={kickerMaxCharacters}/>

		{#if titleSnippet}
			{@render titleSnippet()}
		{:else if title}
			<h1 class="page-hero__title glow-gold-text">{title}</h1>
		{/if}

		<div class="page-hero__description-container">
			<p class="page-hero__description">{description}</p>

			{#if metaSnippet}
				{@render metaSnippet()}
			{/if}
		</div>

		{#if actionSnippet}
			{@render actionSnippet()}
		{/if}
	</div>

	<div class="page-hero__status">
		<span>{statusMain}</span>
		<span class="page-hero__status-active">{statusActive}</span>
	</div>
</section>

<style>
	.page-hero {
		position: relative;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid var(--border);
		margin-bottom: var(--space-xs);
	}

	.page-hero__texture {
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0.04;
		background-image: radial-gradient(circle at 1px 1px, var(--gold) 1px, transparent 0);
		background-size: 26px 26px;
	}

	.page-hero__content {
		position: relative;
		z-index: 10;
		padding: var(--space-xl) var(--space-md);
		display: grid;
		gap: var(--space-xl);
	}

	.page-hero__title {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-3xl);
		font-weight: 900;
		text-transform: uppercase;
		line-height: 0.86;
		letter-spacing: -0.02em;
		background: linear-gradient(
			180deg,
			var(--gold-light) 0%,
			var(--gold-70) 45%,
			var(--gold-dark) 100%
		);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		text-shadow: 0 0 18px var(--gold-glow-55);
	}

	.page-hero__description-container {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-sm);
		max-width: 28rem;
	}

	.page-hero__description {
		max-width: 32rem;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		line-height: 1.6;
		color: var(--muted-foreground);
		margin: 0;
	}

	.page-hero__status {
		position: relative;
		z-index: 10;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-xs);
		border-top: 1px solid var(--gold-border-16);
		background: linear-gradient(to right, var(--surface-26-40), transparent);
		padding: var(--space-xs) var(--space-md);
		font-size: 10px;
		font-family: var(--font-mono);
		text-transform: uppercase;
		color: var(--muted-foreground);
		letter-spacing: 0.135em;
		height: 1.875rem;
	}

	.page-hero__status-active {
		color: var(--gold-dim);
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 650px) {
		.page-hero__content {
			padding: var(--space-xl) var(--space-xl);
		}

		.page-hero__title {
			font-size: 4.5rem;
		}

		.page-hero__status {
			padding: var(--space-xs) var(--space-xl);
		}
	}
	*/
</style>
