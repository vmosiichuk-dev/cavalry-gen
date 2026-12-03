<script lang="ts">
	type Props = {
		values: number[];
		glowThreshold?: number;
		bonusFn?: (val: number) => string | null;
	};

	let { values, glowThreshold = 4, bonusFn }: Props = $props();
</script>

<div class="dice-display">
	{#each values as val}
		<div class="dice-display__wrap">
			{#if bonusFn}
				{@const bonus = bonusFn(val)}
				{#if bonus}
					<span class="dice-display__bonus">{bonus}</span>
				{/if}
			{/if}
			<span class={['dice-display__die', val >= glowThreshold && 'dice-display__die--glow']}>{val}</span>
		</div>
	{/each}
</div>

<style>
	.dice-display {
		display: flex;
		gap: var(--space-xs);
	}

	.dice-display__wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		position: relative;
	}

	.dice-display__bonus {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--gold);
		line-height: 1;
		position: absolute;
		top: -1rem;
		left: 25%;
	}

	.dice-display__die {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		border: 1px solid var(--border);
		border-radius: 2px;
		font-weight: 700;
		font-size: var(--text-base);
		font-family: var(--font-mono);
		background: var(--card);
		color: var(--foreground);
		transition: box-shadow 0.2s ease, border-color 0.2s ease;
	}

	.dice-display__die--glow {
		box-shadow: 0 0 10px var(--gold-40);
		border-color: var(--gold);
		color: var(--gold);
	}
</style>