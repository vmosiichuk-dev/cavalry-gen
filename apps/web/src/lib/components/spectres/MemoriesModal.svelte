<script lang="ts">
	import { X } from '@lucide/svelte';
	import { memoryPrompts } from '$lib/constants/spectre.js';

	type Props = {
		memories: (string | undefined)[];
		lostMemoryIndices?: number[];
		open: boolean;
		onClose: () => void;
	};

	let { memories, lostMemoryIndices = [], open, onClose }: Props = $props();

	const handleKeydown = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			onClose();
		}
	};

	const filledMemories = $derived(
		memories
			.map((text, index) => ({ text, prompt: memoryPrompts[index] as string, index }))
			.filter(
				(entry): entry is { text: string; prompt: string; index: number } =>
					Boolean(entry.text) && !lostMemoryIndices.includes(entry.index)
			)
	);
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div class="memories-modal__backdrop" role="presentation" onclick={onClose}>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="memories-modal__modal grain" role="dialog" aria-modal="true" aria-label="Спогади" tabindex="-1" onclick={(e) => e.stopPropagation()}>
			<div class="memories-modal__header">
				<span class="memories-modal__title">Спогади</span>
				<button type="button" class="memories-modal__close" onclick={onClose} aria-label="Закрити">
					<X size={18} strokeWidth={2} />
				</button>
			</div>

			<div class="memories-modal__body">
				{#if filledMemories.length > 0}
					<div class="memories-modal__list">
						{#each filledMemories as { prompt, text }}
							<div class="memories-modal__row">
								<span class="memories-modal__prompt">{prompt}</span>
								<p class="memories-modal__text">{text}</p>
							</div>
						{/each}
					</div>
				{:else}
					<p class="memories-modal__empty">Спогади ще не записані.</p>
				{/if}
			</div>
		</div>
	</div>
{/if}

<svelte:window onkeydown={handleKeydown} />

<style>
	.memories-modal__backdrop {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--space-md);
		background: var(--surface-10-70);
		backdrop-filter: blur(4px);
		animation: backdropIn 0.2s ease-out both;
	}

	@keyframes backdropIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.memories-modal__modal {
		position: relative;
		width: 100%;
		max-width: 28rem;
		max-height: 80vh;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--surface-18-95);
		animation: modalIn 0.25s ease-out both;
		display: flex;
		flex-direction: column;
	}

	.memories-modal__modal.grain::before {
		z-index: 1;
	}

	@keyframes modalIn {
		from {
			opacity: 0;
			transform: translateY(12px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.memories-modal__header {
		position: relative;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-md);
		border-bottom: 1px solid var(--gold-border-16);
	}

	.memories-modal__title {
		font-family: var(--font-sans);
		font-size: var(--text-lg);
		font-weight: 800;
		color: var(--gold);
	}

	.memories-modal__close {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: var(--space-xs);
		background: transparent;
		border: none;
		color: var(--muted-foreground);
		cursor: pointer;
		transition: color 0.15s ease;
	}

	.memories-modal__close:hover {
		color: var(--foreground);
	}

	.memories-modal__body {
		position: relative;
		z-index: 2;
		overflow-y: auto;
		padding: var(--space-md);
	}

	.memories-modal__list {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.memories-modal__row {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
		padding-bottom: var(--space-md);
		border-bottom: 1px dashed var(--border);
	}

	.memories-modal__row:last-child {
		border-bottom: none;
		padding-bottom: 0;
	}

	.memories-modal__prompt {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		color: var(--muted-foreground);
	}

	.memories-modal__text {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		line-height: 1.5;
		color: var(--foreground);
		text-wrap: balance;
	}

	.memories-modal__empty {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--muted-foreground);
		text-align: center;
		padding: var(--space-lg) 0;
	}
</style>
