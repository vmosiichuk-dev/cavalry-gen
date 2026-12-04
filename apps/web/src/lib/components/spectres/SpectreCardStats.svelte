<script lang="ts">
	import type { SpectreBuild } from '@cavalry-gen/shared-types';

	type Props = {
		build: SpectreBuild;
	};

	let { build }: Props = $props();

	const stats = $derived({
		som: build.stats?.som?.total ?? 0,
		mot: build.stats?.mot?.total ?? 0,
		koh: build.stats?.koh?.total ?? 0,
		tsil: build.stats?.tsil?.total ?? 0,
	});

	const BASE_STATS: { key: keyof typeof stats; uk: string }[] = [
		{ key: 'som', uk: 'СОМ' },
		{ key: 'mot', uk: 'МОТ' },
		{ key: 'koh', uk: 'КОГ' },
		{ key: 'tsil', uk: 'ЦІЛ' },
	];
</script>

<div class="spectre-card__stats-grid">
	{#each BASE_STATS as { key, uk }}
		<div class="spectre-card__stat-wrap clip-notch">
			<div class="spectre-card__stat-inner clip-notch">
				<span class="spectre-card__stat-uk">{uk}</span>
				<span class="spectre-card__stat-value">{stats[key]}</span>
			</div>
		</div>
	{/each}
</div>

<style>
	.spectre-card__stats-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.375rem;
		margin-top: 1rem;
	}

	.spectre-card__stat-wrap {
		background: var(--gold-72-50);
		padding: 1px;
	}

	.spectre-card__stat-inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.125rem;
		background: var(--bg-umber);
		padding: 0.75rem 0;
	}

	.spectre-card__stat-uk {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--gold-dim);
	}

	.spectre-card__stat-value {
		font-family: var(--font-sans);
		font-size: var(--text-xl);
		font-weight: 700;
		line-height: 1;
		letter-spacing: 1px;
		color: var(--gold-dim);
	}
</style>
