<script lang="ts">
	type Props = {
		index: number;
		prompt: string;
		value: string;
		onchange: (value: string) => void;
	};

	let { index, prompt, value, onchange }: Props = $props();

	// svelte-ignore state_referenced_locally
	const inputId = `memory-${index}`;
</script>

<div class="memory-card">
	<div class="memory-card__header">
		<label class="memory-card__prompt" for={inputId}>{prompt}</label>
		<span class="memory-card__hex">{String(index + 1).padStart(2, '0')}</span>
	</div>
	<textarea
		id={inputId}
		class="memory-card__textarea"
		rows="3"
		maxlength="500"
		{value}
		onchange={(e) => onchange(e.currentTarget.value)}
	></textarea>
</div>

<style>
	.memory-card {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.memory-card__header {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--space-sm);
	}

	.memory-card__prompt {
		font-family: var(--font-sans);
		font-size: var(--font-size-1);
		font-weight: 800;
		color: var(--foreground);
		line-height: 1.2;
		flex: 1;
		min-width: 0;
		cursor: pointer;
	}

	.memory-card__hex {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 1.75rem;
		flex-shrink: 0;
		clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
		background: linear-gradient(to bottom, var(--secondary), var(--card));
		font-family: var(--font-mono);
		font-size: 10px;
		font-weight: 700;
		color: var(--gold);
	}

	.memory-card__textarea {
		padding: var(--space-sm);
		background: var(--card);
		color: var(--foreground);
		border: 1px solid var(--border);
		border-radius: 4px;
		font-family: inherit;
		font-size: var(--text-base);
		resize: vertical;
		min-height: 6em;
		transition: border-color 0.15s ease, box-shadow 0.15s ease;
		outline: none;
	}

	.memory-card__textarea:focus {
		border-color: var(--gold);
		box-shadow: 0 0 0 1px var(--gold-72-25);
	}
</style>
