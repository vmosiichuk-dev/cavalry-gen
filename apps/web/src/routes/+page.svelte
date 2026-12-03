<script lang="ts">
	import { PageHero } from '$lib/components/layout/index.js';

	// const spectre = {
	// 	"id": "7aa1ea90-1bee-47b6-94b7-c95c4a801b14",
	// 	"createdAt": "2026-08-24T21:42:42.848Z",
	// 	"updatedAt": "2026-08-24T21:42:42.848Z",
	// 	"name": "Новий Спектр",
	// 	"build": {
	// 		"stats": {
	// 			"som": {
	// 				"rolls": [4, 1, 6],
	// 				"total": 3
	// 			},
	// 			"mot": {
	// 				"rolls": [6, 5, 5],
	// 				"total": 4
	// 			},
	// 			"koh": {
	// 				"rolls": [1, 4, 1],
	// 				"total": 1
	// 			},
	// 			"tsil": {
	// 				"rolls": [4, 2, 4],
	// 				"total": 2
	// 			}
	// 		},
	// 		"step": 4,
	// 		"maxVisitedStep": 5,
	// 		"formation": "posviachenyi",
	// 		"path": {
	// 			"source": "roll",
	// 			"value": 1
	// 		},
	// 		"culture": {
	// 			"source": "pick",
	// 			"value": 8
	// 		},
	// 		"profession": {
	// 			"source": "roll",
	// 			"value": 3
	// 		},
	// 		"equipment": [
	// 			{
	// 				"source": "chosen",
	// 				"table": "armor",
	// 				"name": "Штурмовий карапакс",
	// 				"slots": 2
	// 			},
	// 			{
	// 				"source": "chosen",
	// 				"table": "armor",
	// 				"name": "Штурмовий карапакс",
	// 				"slots": 2
	// 			},
	// 			{
	// 				"source": "roll",
	// 				"table": "armor",
	// 				"roll": 6,
	// 				"name": "Штурмовий карапакс",
	// 				"slots": 2
	// 			},
	// 			{
	// 				"source": "chosen",
	// 				"table": "armor",
	// 				"name": "Штурмовий карапакс",
	// 				"slots": 2
	// 			},
	// 			{
	// 				"source": "chosen",
	// 				"table": "armor",
	// 				"name": "Піхотна бригантина",
	// 				"slots": 1
	// 			},
	// 			{
	// 				"source": "roll",
	// 				"table": "armor",
	// 				"roll": 3,
	// 				"name": "Карапакс Спектра",
	// 				"slots": 1
	// 			}
	// 		],
	// 		"genoline": {
	// 			"source": "roll",
	// 			"value": 3
	// 		}
	// 	}
	// };
</script>

<svelte:head>
	<title>КАВАЛЕРІЯ — Cavalry Generator</title>
</svelte:head>

<div class="dashboard">
	<PageHero
		statusMain="УТРОБА ГОТОВА //"
		statusActive="СИНХРОНІЗАЦІЯ ДОЗВОЛЕНА"
		kickerText="Дім наш — де Спис і&nbsp;стяг, серед зірок"
		kickerMaxCharacters={19}
		description="Генератор персонажів для темного науково-фантастичного меха НРІ."
	>
		{#snippet titleSnippet()}
			<img
				class="hero-title-img"
				src="/deco/cavalry-title.png"
				alt=""
				width="1113"
				height="165"
			/>
		{/snippet}

		{#snippet metaSnippet()}
			<span class="hero-divider"></span>

			<div class="hero-version">
				<svg class="hex-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
				v0.46 — плей-тест
			</div>
		{/snippet}

		{#snippet actionSnippet()}
			<div class="hero-actions">
				<span class="clip-notch-wrap hero-btn">
					<a href="/spectres" class="btn-primary clip-notch">
						<span class="btn-content">Спектри</span>
					</a>
				</span>

				<a href="/cataphracts/generator" class="btn-secondary">Катафракти</a>
			</div>
		{/snippet}
	</PageHero>
</div>

<style>
	.dashboard {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		padding: var(--space-md);
		max-width: 1200px;
		width: 100%;
		flex: 1;
	}

	.hero-title-img {
		width: 100%;
		max-width: 560px;
		object-fit: cover;
		filter: drop-shadow(0 0 15px var(--gold-glow-55));
	}

	.hero-divider {
		display: none;
		width: 1px;
		height: 2rem;
		background: var(--border);
	}

	.hero-version {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.24em;
		color: var(--gold-dim);
	}

	.hex-icon {
		width: 14px;
		height: 14px;
		flex-shrink: 0;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-md);
	}

	.hero-actions > * {
		width: calc(50% - var(--space-sm));
		height: 2.25rem;
		text-align: center;
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 500px) {
		.hero-divider {
			display: block;
		}

		.hero-version {
			margin-left: var(--space-sm);
		}
	}
	*/
</style>
