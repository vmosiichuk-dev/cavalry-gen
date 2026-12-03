<script lang="ts">
	import { STATS, type StatKey } from '@cavalry-gen/shared-types';
	import { RollField } from '$lib/components/dice/index.js';
	import { spectre } from '$lib/stores/spectreStore.svelte.js';

	const getValue = (key: StatKey): number[] | null => {
		const stat = spectre.build.stats?.[key];
		if (!stat || stat.total === 0) return null;
		return stat.rolls;
	};

	const handleOverride = (key: StatKey, val: number | number[]) => {
		if (Array.isArray(val) && val.length === 3) {
			const rolls = [val[0], val[1], val[2]] as [number, number, number];
			spectre.roll.d6x3(key, true, rolls);
		}
	};
</script>

<div class="stats">
	<h2>Характеристики</h2>

	<p class="stats__hint">
		Визначте сильні та слабкі сторони Спектра.
		<br>
		Киньте 3к6 для кожної характеристики.
		<br>
		Бонус +1 за кожні 4 або 5, +2 за кожну 6-тку.
	</p>

	<div class="stats__grid">
		{#each Object.values(STATS) as { key, label }}
			<div class="stats__card">
				<RollField
					diceType="3d6"
					label={label}
					value={getValue(key)}
					onRoll={() => spectre.roll.d6x3(key)}
					onOverride={(val) => handleOverride(key, val)}
				/>
			</div>
		{/each}
	</div>
</div>

<style>
	.stats {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.stats__hint {
		font-size: var(--text-md);
		color: var(--muted-foreground);
		margin: -1rem 0 0;
		text-wrap: balance;
	}

	.stats__grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-xl);
		padding: var(--space-md) 0;
	}

	.stats__card {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		/*padding-bottom: var(--space-md);*/
		/*border-bottom: 1px solid var(--border);*/
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.stats__grid {
			grid-template-columns: 1fr 1fr;
			gap: var(--space-lg);
		}

		.stats__card {
			border-bottom: none;
			padding-bottom: 0;
		}
	}
	*/
</style>