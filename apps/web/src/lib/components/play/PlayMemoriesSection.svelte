<script lang="ts">
	import { ChevronDown, ChevronUp } from '@lucide/svelte';
	import { Panel, PanelHeader, SlotBar } from '$lib/components/ui/index.js';
	import { memoryPrompts } from '$lib/constants/spectre.js';
	import type { PlayTabController } from '$lib/controllers/playTab.svelte.js';
	import { LL } from '$lib/i18n/index.svelte.js';

	type Props = {
		controller: PlayTabController;
		onLoseMemory: (index: number) => void;
		standalone?: boolean;
	};

	let { controller, onLoseMemory, standalone = false }: Props = $props();

	let openIndex = $state<number | null>(null);
	let draft = $state('');

	const memoryText = (index: number): string => {
		const value = controller.build.memories?.[index];
		return typeof value === 'string' ? value : '';
	};

	const toggle = (index: number) => {
		if (controller.isMemoryLost(index)) return;
		if (openIndex === index) {
			openIndex = null;
			return;
		}
		openIndex = index;
		draft = memoryText(index);
	};

	const saveMemory = (index: number) => {
		const trimmed = draft.trim();
		controller.updateMemory(index, trimmed);
		draft = trimmed;
	};

	const formatIndex = (index: number) => String(index + 1).padStart(2, '0');
</script>

<Panel {standalone}>
	<PanelHeader index="09" title={LL.play.memoriesTitle} />
	<div class="play-memories__body">
		<SlotBar
			capacity={memoryPrompts.length}
			totalSlots={controller.filledMemoriesCount}
			label={LL.play.memoriesTitle}
			showOverload={false}
		/>

		<div class="play-memories__list">
			{#each memoryPrompts as prompt, index}
				{@const lost = controller.isMemoryLost(index)}
				{@const text = memoryText(index)}
				{@const filled = text.trim().length > 0}
				<div class={['play-memories__item grain', lost && 'play-memories__item--lost']}>
					<button
						type="button"
						class={['play-memories__header', lost && 'play-memories__header--lost']}
						disabled={lost}
						onclick={() => toggle(index)}
						aria-expanded={openIndex === index}
					>
						<span class="play-memories__index">{formatIndex(index)}</span>
						<span class="play-memories__prompt">{prompt}</span>
						{#if lost}
							<span class="play-memories__lost-badge">{LL.play.memoryLost}</span>
						{:else if openIndex === index}
							<ChevronUp size={16} strokeWidth={2} />
						{:else}
							<ChevronDown size={16} strokeWidth={2} />
						{/if}
					</button>

					{#if openIndex === index && !lost}
						<div class="play-memories__content">
							<textarea
								class="play-memories__textarea"
								rows="4"
								maxlength="500"
								bind:value={draft}
							></textarea>
							<div class="play-memories__actions">
								<button
									type="button"
									class="btn-secondary destructive play-memories__delete"
									disabled={!filled}
									onclick={() => onLoseMemory(index)}
								>
									{LL.play.loseMemory}
								</button>
								<span class="clip-notch-wrap grain scanlines">
									<button
										type="button"
										class="btn-primary clip-notch play-memories__add"
										onclick={() => saveMemory(index)}
									>
										<span class="btn-content">{filled ? LL.play.editMemory : LL.play.addMemory}</span>
									</button>
								</span>
							</div>
						</div>
					{/if}

					{#if lost}
						<div class="play-memories__lost-text" aria-hidden="true">
							{text}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</Panel>

<style>
	.play-memories__body {
		padding: var(--space-md);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.play-memories__list {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.play-memories__item {
		position: relative;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--bg-base-80);
	}

	.play-memories__item.grain::before {
		z-index: 1;
	}

	.play-memories__item--lost {
		border-color: oklch(0.62 0.17 42 / 0.35);
		background: oklch(0.18 0.01 70 / 0.6);
	}

	.play-memories__header {
		position: relative;
		z-index: 3;
		width: 100%;
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-sm) var(--space-md);
		background: transparent;
		border: none;
		cursor: pointer;
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--foreground);
		text-align: left;
		transition: background 0.15s ease;
	}

	.play-memories__header:hover:not(:disabled) {
		background: oklch(0.72 0.05 80 / 0.06);
	}

	.play-memories__header:disabled {
		cursor: default;
	}

	.play-memories__header--lost {
		opacity: 0.6;
	}

	.play-memories__index {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.75rem;
		height: 1.5rem;
		flex-shrink: 0;
		clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
		background: var(--gold-15);
		font-family: var(--font-mono);
		font-size: 10px;
		font-weight: 600;
		color: var(--gold);
	}

	.play-memories__prompt {
		flex: 1;
	}

	.play-memories__lost-badge {
		font-family: var(--font-mono);
		font-size: 9px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		color: var(--rust);
		border: 1px solid var(--rust-40);
		padding: 2px 6px;
		border-radius: 2px;
		background: var(--rust-8);
	}

	.play-memories__content {
		position: relative;
		z-index: 3;
		padding: var(--space-sm) var(--space-md) var(--space-md);
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		border-top: 1px solid var(--border);
	}

	.play-memories__textarea {
		width: 100%;
		padding: var(--space-sm);
		background: var(--bg-base-90);
		color: var(--foreground);
		border: 1px solid var(--border);
		border-radius: 2px;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		resize: vertical;
		min-height: 6em;
		outline: none;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.play-memories__textarea:focus {
		border-color: var(--gold-dim);
		box-shadow: 0 0 0 1px var(--gold-72-25);
	}

	.play-memories__actions {
		display: flex;
		align-items: center;
		gap: var(--space-md);
		flex-wrap: wrap;
		padding-top: var(--space-sm);
		border-top: 1px solid var(--gold-border-16);
	}

	.play-memories__actions > * {
		width: calc(50% - var(--space-sm));
		height: 2.25rem;
		text-align: center;
	}

	.play-memories__actions :global(.scanlines) {
		position: relative;
	}

	.play-memories__delete {
		padding-inline: var(--space-xs);
		font-size: 10px;
		letter-spacing: 0.1em;
		white-space: nowrap;
		cursor: pointer;
	}

	.play-memories__delete:disabled,
	.play-memories__delete:disabled:hover {
		opacity: 0.45;
		cursor: not-allowed;
		border-color: var(--choco-8);
		color: var(--choco-6);
	}

	.play-memories__add {
		border: 0;
		cursor: pointer;
	}

	.play-memories__lost-text {
		position: relative;
		z-index: 3;
		padding: var(--space-sm) var(--space-md) var(--space-md);
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--muted-foreground);
		filter: blur(2px) grayscale(0.6);
		opacity: 0.55;
		user-select: text;
		pointer-events: auto;
	}
</style>
