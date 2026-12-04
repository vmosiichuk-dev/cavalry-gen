import type {
	AppearanceEntry,
	CultureEntry,
	FormationType,
	GenolineEntry,
	NameEntry,
	Path,
	Profession,
	TalismanEntry,
} from '@cavalry-gen/shared-types';
import { alertStore } from '$lib/stores/alertStore.svelte.js';
import { spectreLibrary } from '$lib/stores/spectreLibrary.svelte.js';
import { spectre } from '$lib/stores/spectreStore.svelte.js';
import { toastStore } from '$lib/stores/toastStore.svelte.js';
import {
	getAppearanceEntry,
	getCultureEntry,
	getDisplayName,
	getFormationEntry,
	getGenolineEntry,
	getNameEntry,
	getPathEntry,
	getProfessionEntry,
	getTalismanEntry,
} from '$lib/utils/buildEntries.js';

export class SummaryForm {
	shareOpen = $state(false);

	cultureEntry = $derived<CultureEntry | null>(getCultureEntry(spectre.build));
	professionEntry = $derived<Profession | null>(getProfessionEntry(spectre.build));
	genolineEntry = $derived<GenolineEntry | null>(getGenolineEntry(spectre.build));
	formationEntry = $derived<FormationType | null>(getFormationEntry(spectre.build));
	pathEntry = $derived<Path | null>(getPathEntry(spectre.build));
	nameEntry = $derived<NameEntry | null>(getNameEntry(spectre.build));
	displayName = $derived<string>(getDisplayName(spectre.build));
	appearanceEntry = $derived<AppearanceEntry | null>(getAppearanceEntry(spectre.build));
	talismanEntry = $derived<TalismanEntry | null>(getTalismanEntry(spectre.build));

	isSaved = $derived(
		!!spectre.build.savedSpectreId && spectreLibrary.exists(spectre.build.savedSpectreId)
	);

	async saveToLibrary() {
		const saved = await spectreLibrary.save(spectre.snapshot);
		spectre.set.savedSpectreId(saved.id);
		toastStore.show('Спектра збережено в бібліотеці', 'success');
	}

	async updateLibrary() {
		const saved = await spectreLibrary.save(spectre.snapshot);
		spectre.set.savedSpectreId(saved.id);
		toastStore.show('Оновлено в бібліотеці', 'success');
	}

	async saveAsCopy() {
		// create() deliberately allocates a fresh id, so the copy never
		// collides with the record it was created from.
		const saved = await spectreLibrary.create(spectre.snapshot);
		spectre.set.savedSpectreId(saved.id);
		toastStore.show('Копію збережено', 'success');
	}

	handleRevert() {
		void alertStore
			.ask('Скинути всі дані', 'Скинути всі дані та почати спочатку?')
			.then((confirmed) => {
				if (confirmed) {
					spectre.reset();
				}
			});
	}
}
