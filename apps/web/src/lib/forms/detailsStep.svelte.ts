import type { AppearanceEntry, Gender, NameEntry, TalismanEntry } from '@cavalry-gen/shared-types';
import { appearanceTable, namesTable, talismanTable } from '@cavalry-gen/shared-types';
import { getVisiblePortraits, NO_PORTRAIT_PATH } from '$lib/constants/spectre.js';
import { spectre } from '$lib/stores/spectreStore.svelte.js';
import {
	getAppearanceEntry,
	getDisplayName,
	getNameEntry,
	getSquireDisplayName,
	getSquireNameEntry,
	getTalismanEntry,
} from '$lib/utils/buildEntries.js';
import { readImageAsDataUrl, resizeImage, validateImageFile } from '$lib/utils/imageUpload.js';
import { RollableField } from './rollableField.svelte.js';

export class DetailsStepForm {
	constructor() {
		if (!spectre.build.gender) {
			spectre.set.gender('male');
		}
	}

	name = new RollableField<number>({
		getStore: () => spectre.build.spectreName,
		setStore: (value) => {
			spectre.build.spectreName = value;
		},
		roll: () => spectre.roll.d66('spectreName'),
		isValidRoll: (value) => value >= 11 && value <= 66,
		pickCount: () => namesTable.length,
	});

	appearance = new RollableField<number>({
		getStore: () => spectre.build.appearance,
		setStore: (value) => {
			spectre.build.appearance = value;
		},
		roll: () => spectre.roll.d20('appearance'),
		isValidRoll: (value) => value >= 1 && value <= 20,
		pickCount: () => appearanceTable.length,
	});

	talisman = new RollableField<number>({
		getStore: () => spectre.build.talisman,
		setStore: (value) => {
			spectre.build.talisman = value;
		},
		roll: () => spectre.roll.d20('talisman'),
		isValidRoll: (value) => value >= 1 && value <= 20,
		pickCount: () => talismanTable.length,
	});

	squireName = new RollableField<number>({
		getStore: () => spectre.build.squireName,
		setStore: (value) => {
			spectre.set.squireName(value);
		},
		roll: () => spectre.roll.d66('squireName'),
		isValidRoll: (value) => value >= 11 && value <= 66,
		pickCount: () => namesTable.length,
	});

	nameEntry = $derived<NameEntry | null>(getNameEntry(spectre.build));
	displayName = $derived<string>(getDisplayName(spectre.build));
	appearanceEntry = $derived<AppearanceEntry | null>(getAppearanceEntry(spectre.build));
	talismanEntry = $derived<TalismanEntry | null>(getTalismanEntry(spectre.build));
	squireNameEntry = $derived<NameEntry | null>(getSquireNameEntry(spectre.build));
	displaySquireName = $derived<string>(getSquireDisplayName(spectre.build));
	visiblePortraits = $derived<readonly string[]>(getVisiblePortraits(spectre.build.gender));

	buildGender = $derived<Gender | undefined>(spectre.build.gender);
	buildPortrait = $derived<string | undefined>(spectre.build.portrait);
	customPortrait = $derived<string | undefined>(spectre.build.customPortrait);
	customPortraitStorageId = $derived<string | undefined>(spectre.build.customPortraitStorageId);
	hasCustomPortrait = $derived<boolean>(
		(this.customPortrait?.startsWith('data:') ?? false) ||
			this.customPortraitStorageId !== undefined
	);
	isNoPortrait = $derived<boolean>(
		this.buildPortrait === undefined ||
			this.buildPortrait === '' ||
			this.buildPortrait === NO_PORTRAIT_PATH
	);
	isCustomPortraitSelected = $derived<boolean>(
		this.hasCustomPortrait && this.buildPortrait === this.customPortrait
	);

	carouselPortraits = $derived<readonly string[]>([
		...(this.hasCustomPortrait && this.customPortrait ? [this.customPortrait] : []),
		NO_PORTRAIT_PATH,
		...this.visiblePortraits,
	]);

	carouselInitialIndex = $derived<number>(
		this.buildPortrait
			? Math.max(0, this.carouselPortraits.indexOf(this.buildPortrait))
			: this.carouselPortraits.indexOf(NO_PORTRAIT_PATH)
	);

	selectedPortraitLabel = $derived<string | null>(
		this.isNoPortrait ? 'Без портрета' : this.isCustomPortraitSelected ? 'Власний портрет' : null
	);

	buildSquireName = $derived<string>(spectre.build.squireNameOverride ?? '');
	buildSquireGender = $derived<Gender | undefined>(spectre.build.squireGender);
	buildNameOverride = $derived<string>(spectre.build.nameOverride ?? '');

	uploadError = $state<string | null>(null);
	cropModalOpen = $state<boolean>(false);
	cropModalSource = $state<string | null>(null);

	nameOptions = $derived(() =>
		namesTable.map((entry, i) => ({
			value: String(i),
			label:
				this.buildGender === 'female'
					? entry.female
					: this.buildGender === 'male'
						? entry.male
						: entry.general,
		}))
	);

	squireNameOptions = $derived(() =>
		namesTable.map((entry, i) => ({
			value: String(i),
			label:
				this.buildSquireGender === 'female'
					? entry.female
					: this.buildSquireGender === 'male'
						? entry.male
						: entry.general,
		}))
	);

	getMemory(index: number): string {
		return spectre.build.memories?.[index] ?? '';
	}

	selectPortraitByIndex(index: number) {
		if (this.hasCustomPortrait) {
			if (index === 0) {
				spectre.set.portrait(this.customPortrait ?? '');
				return;
			}
			if (index === 1) {
				spectre.set.portrait('');
				return;
			}
			spectre.set.portrait(this.visiblePortraits[index - 2] ?? '');
			return;
		}
		if (index === 0) {
			spectre.set.portrait('');
			return;
		}
		spectre.set.portrait(this.visiblePortraits[index - 1] ?? '');
	}

	async startFileUpload(file: File) {
		this.uploadError = null;
		const valid = validateImageFile(file);
		if (!valid.ok) {
			this.uploadError = valid.error;
			return;
		}
		try {
			const dataUrl = await readImageAsDataUrl(file);
			this.cropModalSource = dataUrl;
			this.cropModalOpen = true;
		} catch {
			this.uploadError = 'Не вдалося обробити зображення';
		}
	}

	async finishCroppedUpload(dataUrl: string) {
		try {
			const resized = await resizeImage(dataUrl, 800, 0.85);
			spectre.set.customPortrait(resized);
			spectre.set.customPortraitStorageId(undefined);
			spectre.set.portrait(resized);
			this.closeCropModal();
		} catch {
			this.uploadError = 'Не вдалося обробити зображення';
		}
	}

	closeCropModal() {
		this.cropModalOpen = false;
		this.cropModalSource = null;
	}

	clearUpload() {
		this.uploadError = null;
		const wasSelected = this.isCustomPortraitSelected;
		spectre.set.customPortrait(undefined);
		spectre.set.customPortraitStorageId(undefined);
		if (wasSelected) {
			spectre.set.portrait('');
		}
	}
}
