<script lang="ts">
	import type { SavedSpectre, SpectreBuild } from '@cavalry-gen/shared-types';
	import { onDestroy } from 'svelte';
	import DicePickerModal from '$lib/components/play/DicePickerModal.svelte';
	import PlayEquipmentSection from '$lib/components/play/PlayEquipmentSection.svelte';
	import PlayMemoriesSection from '$lib/components/play/PlayMemoriesSection.svelte';
	import PlayPageHeader from '$lib/components/play/PlayPageHeader.svelte';
	import PlayTracker from '$lib/components/play/PlayTracker.svelte';
	import { SpectreCard } from '$lib/components/spectres/index.js';
	import { Button, Panel, PanelHeader } from '$lib/components/ui/index.js';
	import { PlayTabController } from '$lib/controllers/playTab.svelte.js';
	import { PlayEquipmentForm } from '$lib/forms/playEquipment.svelte.js';
	import { LL } from '$lib/i18n/index.svelte.js';
	import { alertStore } from '$lib/stores/alertStore.svelte.js';

	let {
		spectre,
		onSave,
	}: {
		spectre: SavedSpectre;
		onSave: (build: SpectreBuild) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let controller = $state(
		new PlayTabController(
			() => spectre.build,
			(build) => onSave(build)
		)
	);
	// svelte-ignore state_referenced_locally
	let equipmentForm = $state(
		new PlayEquipmentForm(
			() => spectre.build,
			(build) => onSave(build),
			{
				onItemAdded: (index) => controller.markEquipmentCarried(index),
				onItemRemoved: (index) => controller.unmarkEquipmentCarried(index),
			}
		)
	);

	let diceModalOpen = $state(false);

	let noteText = $state('');
	let editingNoteId = $state<string | null>(null);

	// The controller owns an $effect.root; tear it down with the component so
	// remounts cannot accumulate live effects writing into the same build.
	onDestroy(() => controller.dispose());

	const startEditNote = (id: string) => {
		const note = controller.notesArray.find((n) => n.id === id);
		if (note) {
			noteText = note.text;
			editingNoteId = id;
		}
	};

	const saveNote = () => {
		const text = noteText.trim();
		if (!text) return;

		if (editingNoteId) {
			controller.updateNote(editingNoteId, text);
			editingNoteId = null;
		} else {
			controller.addNote(text);
		}
		noteText = '';
	};

	const loseMemory = async (index: number) => {
		const confirmed = await alertStore.ask(
			LL.play.loseMemoryConfirmTitle,
			LL.play.loseMemoryConfirmMessage,
			{ confirmLabel: 'Втратити', cancelLabel: 'Скасувати' }
		);
		if (confirmed) controller.loseMemory(index);
	};

	const editHref = $derived(`/spectres/generator?editId=${spectre.id}`);
</script>

<div class="play__header-wrap">
	<PlayPageHeader {editHref} onDiceClick={() => (diceModalOpen = true)} spectreName={spectre.name} />
</div>

<DicePickerModal open={diceModalOpen} onClose={() => (diceModalOpen = false)} />

<div class="play-tab">
	<div class="play-tab__identity">
		<SpectreCard {spectre} index={0} isNew={false} designation="СПЕКТР">
			{#snippet bonuses()}
					{#if controller.detectedBonuses.length > 0}
						{#each controller.detectedBonuses as bonus}
							<div class="spectre-card__detail-row">
								<span class="spectre-card__detail-label">
									{bonus.source === 'formation' ? LL.play.bonusSourceFormation : LL.play.bonusSourceEquipment}
									({bonus.name}):
								</span>
								<p class="spectre-card__detail-value__description">{bonus.description}</p>
							</div>
						{/each}
					{/if}
			{/snippet}
		</SpectreCard>
	</div>

	<!-- Characteristics -->
	<PlayTracker {controller} />

	<!-- Equipment -->
	<PlayEquipmentSection build={spectre.build} {controller} form={equipmentForm} standalone />

	<!-- Memories -->
	<PlayMemoriesSection {controller} onLoseMemory={loseMemory} standalone />

	<!-- Notes -->
	<Panel standalone>
		<PanelHeader index="10" title="Нотатки" />
		<div class="play-tab__panel-body">
			{#if controller.notesArray.length > 0}
				<ul class="play-tab__notes-list">
					{#each controller.notesArray as note}
						<li class="play-tab__note-item grain">
							<div class="play-tab__note-text">{note.text}</div>
							<div class="play-tab__note-actions">
								<button
									type="button"
									class="play-tab__btn-icon"
									onclick={() => startEditNote(note.id)}
									aria-label="Редагувати"
								>
									✎
								</button>
								<button
									type="button"
									class="play-tab__btn-icon play-tab__btn-icon--danger"
									onclick={() => controller.deleteNote(note.id)}
									aria-label="Видалити"
								>
									✕
								</button>
							</div>
						</li>
					{/each}
				</ul>
			{/if}

			<textarea
				class="play-tab__notes-area"
				rows="6"
				placeholder={editingNoteId ? 'Редагуйте нотатку...' : 'Сесійні нотатки...'}
				bind:value={noteText}
			></textarea>
			<div class="play-tab__note-actions-row">
				<div class="play-tab__cta-wrap grain scanlines">
					<Button variant="primary" class="clip-notch" onclick={saveNote}>
						{editingNoteId ? 'Оновити' : 'Додати'}
					</Button>
				</div>
				{#if editingNoteId}
					<button
						type="button"
						class="play-tab__btn-note-action"
						onclick={() => {
							editingNoteId = null;
							noteText = '';
						}}
					>
						Скасувати
					</button>
				{/if}
			</div>
		</div>
	</Panel>

	<!-- Actions -->
	<!-- <PlayActions build={spectre.build} onSaveToLibrary={onSaveToLibrary} /> -->
</div>

<style>
	.play-tab {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.play-tab__identity {
		display: flex;
		flex-direction: column;
	}

	.play-tab__panel-body {
		padding: var(--space-md);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.play-tab__notes-area {
		width: 100%;
		padding: var(--space-sm);
		background: var(--bg-base-90);
		color: var(--foreground);
		border: 1px solid var(--border);
		border-radius: 2px;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		resize: vertical;
		outline: none;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.play-tab__notes-area::placeholder {
		color: var(--muted-foreground);
		opacity: 0.7;
	}

	.play-tab__notes-area:focus {
		border-color: var(--gold-dim);
		box-shadow: 0 0 0 1px var(--gold-72-25);
	}

	.play-tab__notes-list {
		list-style: none;
		margin: 0 0 var(--space-md) 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.play-tab__note-item {
		position: relative;
		overflow: hidden;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		padding: var(--space-sm);
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--bg-base-80);
		gap: var(--space-sm);
	}

	.play-tab__note-item.grain::before {
		z-index: 1;
	}

	.play-tab__note-text {
		position: relative;
		z-index: 2;
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		flex: 1;
		white-space: pre-wrap;
		word-break: break-word;
		color: var(--foreground);
	}

	.play-tab__note-actions {
		position: relative;
		z-index: 2;
		display: flex;
		gap: var(--space-xs);
		flex-shrink: 0;
	}

	.play-tab__btn-icon {
		width: 2rem;
		height: 2rem;
		background: transparent;
		border: 1px solid var(--border);
		border-radius: 2px;
		cursor: pointer;
		font-size: var(--text-base);
		color: var(--muted-foreground);
		transition:
			border-color 0.15s ease,
			color 0.15s ease,
			background 0.15s ease;
	}

	.play-tab__btn-icon:hover {
		border-color: var(--gold-dim);
		color: var(--gold);
		background: var(--gold-72-8);
	}

	.play-tab__btn-icon--danger:hover {
		border-color: var(--rust);
		color: var(--rust);
		background: var(--rust-8);
	}

	.play-tab__note-actions-row {
		display: flex;
		gap: var(--space-sm);
		align-items: center;
	}

	.play-tab__cta-wrap {
		position: relative;
		display: inline-flex;
		padding: 1px;
		background: var(--gold-dim);
		clip-path: polygon(
			0 0,
			calc(100% - 14px) 0,
			100% 14px,
			100% 100%,
			14px 100%,
			0 calc(100% - 14px)
		);
		overflow: hidden;
	}

	.play-tab__cta-wrap.grain::before,
	.play-tab__cta-wrap.scanlines::after {
		z-index: 1;
	}

	.play-tab__cta-wrap :global(.cav-btn) {
		border: none;
		clip-path: polygon(
			0 0,
			calc(100% - 14px) 0,
			100% 14px,
			100% 100%,
			14px 100%,
			0 calc(100% - 14px)
		);
	}

	.play-tab__btn-note-action {
		padding: var(--space-xs) var(--space-sm);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: 2px;
		color: var(--muted-foreground);
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		cursor: pointer;
		transition:
			border-color 0.15s ease,
			color 0.15s ease;
	}

	.play-tab__btn-note-action:hover {
		border-color: var(--gold-72-50);
		color: var(--foreground);
	}

	@media print {
		:global(.play-header) {
			display: none !important;
		}
	}
</style>
