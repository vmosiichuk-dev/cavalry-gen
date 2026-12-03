<script lang="ts">
	import { PageHero } from '$lib/components/layout/index.js';
	import {
		EmptySpectreSlot,
		SpectreCard,
		SpectreCardFooter,
		SpectreCardStats,
	} from '$lib/components/spectres/index.js';
	import { spectreLibrary } from '$lib/stores/spectreLibrary.svelte.js';
	import { toastStore } from '$lib/stores/toastStore.svelte.js';
	import { generateRandomSpectreBuild } from '$lib/utils/randomSpectre.js';

	const spectres = $derived(spectreLibrary.all.slice().reverse());

	let recruiting = $state(false);
	let newlyCreatedId = $state<string | null>(null);

	async function recruitRandomSpectre() {
		if (recruiting) return;
		recruiting = true;

		try {
			const build = generateRandomSpectreBuild();
			const saved = await spectreLibrary.create(build);
			newlyCreatedId = saved.id;
			toastStore.show('Спектра найнято', 'success');
			setTimeout(() => {
				newlyCreatedId = null;
			}, 1000);
		} catch {
			toastStore.show('Помилка найму спектра', 'error');
		} finally {
			recruiting = false;
		}
	}
</script>

<svelte:head>
	<title>Спектри — Cavalry Registry</title>
	<meta name="description" content="Saved spectre line-up for the Cavalry dark sci-fi mech RPG." />
</svelte:head>

<div class="spectres-page">
	<PageHero
		statusMain="РЕЄСТР // СПЕКТРИ"
		statusActive="ДАНІ ЗАВАНТАЖЕНО"
		kickerText="Каста воїнів у світі феодальної анархії Межі"
		kickerMaxCharacters={23}
		title="Спектри"
		description="Відомі спектри Межі. Оберіть досьє або найміть нового спектра."
	>
		{#snippet titleSnippet()}
			<img
				class="hero-title-img"
				src="/deco/cavalry-title-2.png"
				alt=""
				width="2752"
				height="593"
			/>
		{/snippet}
	</PageHero>

	<div class="spectres-grid">
		<EmptySpectreSlot onRecruitRandom={recruitRandomSpectre} {recruiting} />

		{#each spectres as spectre, index (spectre.id)}
			<SpectreCard {spectre} {index} isNew={spectre.id === newlyCreatedId}>
				{#snippet stats()}<SpectreCardStats build={spectre.build} />{/snippet}
				{#snippet footer()}<SpectreCardFooter {spectre} />{/snippet}
			</SpectreCard>
		{/each}
	</div>
</div>

<style>
	.hero-title-img {
		width: 70%;
		max-width: 560px;
		object-fit: cover;
		filter: drop-shadow(0 0 15px var(--gold-glow-55));
	}

	.spectres-page {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		padding: var(--space-md);
		width: 100%;
		max-width: 72rem;
		margin: 0 auto;
		flex: 1;
	}

	.spectres-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1rem;
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.spectres-page {
			padding: var(--space-xl);
		}

		.spectres-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	*/

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 1024px) {
		.spectres-grid {
			grid-template-columns: repeat(4, 1fr);
		}
	}
	*/
</style>
