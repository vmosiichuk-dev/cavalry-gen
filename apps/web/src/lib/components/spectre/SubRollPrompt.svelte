<script lang="ts">
	type Props = {
		options: string[];
		onRoll: (index: number) => void;
	};

	let { options, onRoll }: Props = $props();
</script>

<div class="sub-roll-prompt">
	<p class="sub-roll-prompt__message">Необхідний додатковий кидок (d6):</p>
	<div class="sub-roll-prompt__options">
		{#each options as option, i}
			<button type="button" class="sub-roll-prompt__btn" onclick={() => onRoll(i)}>
				<span class="sub-roll-prompt__num">{i + 1}</span>
				<span class="sub-roll-prompt__label">{option}</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.sub-roll-prompt {
		padding: var(--space-md);
		border: 1px dashed var(--gold);
		border-radius: 2px;
		background: var(--popover);
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.sub-roll-prompt__message {
		font-size: var(--text-sm);
		font-weight: 700;
		margin: 0;
	}

	.sub-roll-prompt__options {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.sub-roll-prompt__btn {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-xs) var(--space-sm);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: 2px;
		cursor: pointer;
		font-family: inherit;
		font-size: var(--text-sm);
		color: var(--foreground);
		text-align: left;
	}

	.sub-roll-prompt__btn:hover {
		background: var(--card);
		border-color: var(--gold);
	}

	.sub-roll-prompt__num {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		background: var(--gold);
		color: var(--card);
		/*font-size: var(--text-xs);*/
		font-weight: 700;
		flex-shrink: 0;
	}

	.sub-roll-prompt__label {
		line-height: 1.3;
	}
</style>