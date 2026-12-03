<script lang="ts">
	import type { SpectreBuild } from '@cavalry-gen/shared-types';
	import { page } from '$app/state';
	import { PageFooter, PageHeader } from '$lib/components/layout/index.js';
	import SpectrePlayTab from '$lib/components/play/SpectrePlayTab.svelte';
	import { spectreLibrary } from '$lib/stores/spectreLibrary.svelte.js';

	const spectreId = $derived(page.params.spectreId ?? '');
	const spectre = $derived(spectreLibrary.get(spectreId));

	function handleSave(build: SpectreBuild) {
		if (spectreLibrary.exists(spectreId)) {
			void spectreLibrary.update(spectreId, build);
		}
	}
</script>

<svelte:head>
	<title>Cavalry Generator — {spectre?.name ?? 'Гра'}</title>
</svelte:head>

<div class="play">
<!--	<PageHeader />-->
	{#if spectre}
		<SpectrePlayTab {spectre} onSave={handleSave} />
	{:else}
		<p class="not-found">Спектра не знайдено.</p>
	{/if}
<!--	<PageFooter />-->
</div>

<style>
	.play {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		padding: 0 var(--space-md) var(--space-md);
		max-width: 1200px;
		margin: 0 auto;
		width: 100%;
		flex: 1;
	}

	:global(.play__header-wrap) {
		position: sticky;
		top: 0;
		z-index: 51;
		padding-block: 1rem;
		background: linear-gradient(var(--background), 98.5%, transparent);
	}

	.not-found {
		color: var(--muted-foreground);
		font-family: var(--font-mono);
		font-size: var(--text-sm);
	}
</style>
