<script lang="ts">
	import type { SavedSpectre } from '@cavalry-gen/shared-types';
	import { alertStore } from '$lib/stores/alertStore.svelte.js';
	import { spectreLibrary } from '$lib/stores/spectreLibrary.svelte.js';
	import { toastStore } from '$lib/stores/toastStore.svelte.js';

	type Props = {
		spectre: SavedSpectre;
	};

	let { spectre }: Props = $props();

	const handleDelete = async () => {
		const confirmed = await alertStore.ask(
			'Видалення Спектра',
			'Ця дія незворотна. Ви впевнені, що хочете видалити цього Спектра з реєстру?',
			{ cancelLabel: 'Скасувати', confirmLabel: 'Видалити' }
		);
		if (confirmed) {
			spectreLibrary.delete(spectre.id);
			toastStore.show('Спектра видалено з реєстру', 'success');
		}
	};
</script>

<div class="spectre-card__footer">
	<button onclick={handleDelete} class="btn-secondary destructive">Видалити</button>

	<span class="clip-notch-wrap grain scanlines">
		<a href="/play/{spectre.id}" class="btn-primary clip-notch">
			<span class="btn-content">Відкрити</span>
		</a>
	</span>
</div>

<style>
	.spectre-card__footer {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 1rem;
		padding-block: 1rem 0.25rem;
		border-top: 1px solid var(--gold-border-16);
		gap: var(--space-md);
		flex-wrap: wrap;
	}

	.spectre-card__footer > * {
		width: calc(50% - var(--space-sm));
		height: 2.25rem;
		text-align: center;
	}

	.spectre-card__footer :global(.scanlines) {
		position: relative;
	}
</style>
