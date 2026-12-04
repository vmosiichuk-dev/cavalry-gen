<script lang="ts">
	import type { SavedSpectre } from '@cavalry-gen/shared-types';
	import { CopyPlus, RefreshCcwDot, Save, Share2 } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { SpectreCard, SpectreCardStats } from '$lib/components/spectres/index.js';
	import SpectreLoadoutCard from '$lib/components/spectres/SpectreLoadoutCard.svelte';
	import { TextField } from '$lib/components/ui/index.js';
	import { SummaryForm } from '$lib/forms/summaryForm.svelte.js';
	import { spectre } from '$lib/stores/spectreStore.svelte.js';
	import ShareSheet from './ShareSheet.svelte';

	const form = new SummaryForm();

	const previewSpectre = $derived<SavedSpectre>({
		id: spectre.build.savedSpectreId ?? spectre.build.previewId ?? 'preview',
		createdAt: new Date().toISOString(),
		updatedAt: new Date().toISOString(),
		name: form.displayName ?? 'Спектр',
		build: spectre.snapshot,
	});
</script>

{#snippet actionBtn(title: string, onclick: () => void, extraClasses: string = '', icon: Snippet)}
	<button type="button" class="summary__icon-btn {extraClasses}" {title} {onclick}>
		{@render icon()}
	</button>
{/snippet}

{#snippet saveIcon()}<Save size={20} strokeWidth={2} />{/snippet}
{#snippet copyIcon()}<CopyPlus size={20} strokeWidth={2} />{/snippet}
{#snippet shareIcon()}<Share2 size={20} strokeWidth={2} />{/snippet}
{#snippet revertIcon()}<RefreshCcwDot size={20} strokeWidth={2} />{/snippet}

<article class="summary">
	<h2>Підсумок</h2>
	<p class="summary__hint">
		Перевірте вашого Спектра. Заповніть ім'я гравця та збережіть персонажа в бібліотеці. Ви завжди можете повернутись і змінити окремі значення пізніше.
		<br><br>
		Також у вас є можливість зберегти заповнений лист персонажа, роздрукувати графічні картки нижче або поділитись посиланням з вашим майстром/гравцями.
	</p>

	<div class="summary__player-card">
		<label class="summary__player-label" for="summary-player-input">Ім'я гравця</label>
		<TextField
			id="summary-player-input"
			value={spectre.build.playerName ?? ''}
			placeholder="Ваше ім'я"
			onchange={(value) => spectre.set.playerName(value)}
		/>
	</div>
	<div class="summary__sheet">
		<div class="summary__spectre-card">
			<SpectreCard spectre={previewSpectre} index={0} isNew={false} designation="СПЕКТР">
				{#snippet stats()}<SpectreCardStats build={previewSpectre.build} />{/snippet}
			</SpectreCard>
		</div>

		<SpectreLoadoutCard spectre={previewSpectre} />
	</div>
</article>

<div class="summary__actions">
	{@render actionBtn(
		form.isSaved ? 'Оновити в бібліотеці' : 'Зберегти в бібліотеку',
		() => {
			if (form.isSaved) form.updateLibrary();
			else form.saveToLibrary();
		},
		form.isSaved ? 'summary__icon-btn--saved' : '',
		saveIcon
	)}

	{@render actionBtn('Зберегти як копію', form.saveAsCopy, '', copyIcon)}

	{@render actionBtn('Поділитися', () => { form.shareOpen = true; }, '', shareIcon)}

	{@render actionBtn('Скинути та почати спочатки', form.handleRevert, 'summary__icon-btn--danger', revertIcon)}
</div>

<ShareSheet open={form.shareOpen} build={spectre.snapshot} onClose={() => { form.shareOpen = false; }} />

<style>
	.summary {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.summary__hint {
		font-size: var(--text-md);
		color: var(--muted-foreground);
		margin: -1rem 0 0;
		text-wrap: balance;
	}

	.summary__player-card {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.summary__player-label {
		font-family: var(--font-sans);
		font-size: var(--font-size-1);
		font-weight: 800;
		color: var(--foreground);
		line-height: 1.2;
		flex: 1;
		min-width: 0;
		cursor: pointer;
	}

	.summary__player-card :global(.text-field__input) {
		max-width: none;
	}

	.summary__sheet {
		display: flex;
		flex-direction: column;
		gap: var(--space-xl);
	}

	.summary__actions {
		display: flex;
		gap: var(--space-md);
		justify-content: center;
		padding-block: var(--space-sm);
	}

	.summary__icon-btn {
		position: relative;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		background: var(--secondary);
		border: 1px solid var(--border);
		border-radius: 2px;
		cursor: pointer;
		color: var(--foreground);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
	}

	.summary__icon-btn:hover {
		border-color: var(--gold-72-50);
		color: var(--gold);
	}

	.summary__icon-btn--saved {
		border-color: var(--gold);
		background: var(--gold);
		color: var(--primary-foreground);
	}

	.summary__icon-btn--saved:hover {
		background: var(--gold-dim);
		border-color: var(--gold-dim);
	}

	.summary__icon-btn--danger:hover {
		border-color: var(--rust);
		color: var(--rust);
	}

	.summary__icon-btn :global(svg) {
		width: 1.1rem;
		height: 1.1rem;
	}

	@media print {
		.summary__actions,
		.summary__player-card,
		:global(.panel-header) {
			display: none !important;
		}
		.summary {
			gap: var(--space-sm);
		}
	}
</style>
