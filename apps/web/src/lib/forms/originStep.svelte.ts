import type { CultureEntry, GenolineEntry, Profession } from '@cavalry-gen/shared-types';
import { cultureTable, genolineTable, SOURCE } from '@cavalry-gen/shared-types';
import type { PickOption } from '$lib/components/ui/PickField.svelte';
import { spectre } from '$lib/stores/spectreStore.svelte.js';
import {
	getCultureEntry,
	getGenolineEntry,
	getProfessionEntry,
	isStrizhBorn,
} from '$lib/utils/buildEntries.js';
import { RollableField } from './rollableField.svelte.js';

export class OriginStepForm {
	culture = new RollableField<[number, number]>({
		getStore: () => spectre.build.culture,
		setStore: (value) => {
			spectre.build.culture = value;
		},
		roll: () => spectre.roll.d6x2('culture'),
		isValidRoll: ([a, b]) => a >= 1 && a <= 6 && b >= 1 && b <= 6,
		pickCount: () => cultureTable.length,
	});

	profession = new RollableField<number>({
		getStore: () => spectre.build.profession,
		setStore: (value) => {
			spectre.build.profession = value;
		},
		roll: () => spectre.roll.d6('profession'),
		isValidRoll: (value) => value >= 1 && value <= 6,
		pickCount: () => this.cultureEntry?.professions.length ?? 0,
	});

	genoline = new RollableField<number>({
		getStore: () => spectre.build.genoline,
		setStore: (value) => {
			spectre.build.genoline = value;
		},
		roll: () => spectre.roll.d6('genoline'),
		isValidRoll: (value) => value >= 1 && value <= 6,
		pickCount: () => genolineTable.length,
	});

	get cultureEntry(): CultureEntry | null {
		return getCultureEntry(spectre.build);
	}

	get professionEntry(): Profession | null {
		return getProfessionEntry(spectre.build);
	}

	get genolineEntry(): GenolineEntry | null {
		return getGenolineEntry(spectre.build);
	}

	get isStrizhBorn(): boolean {
		return isStrizhBorn(spectre.build);
	}

	get cultureOptions(): PickOption[] {
		return cultureTable.map((culture, index) => ({ value: String(index), label: culture.name }));
	}

	get professionOptions(): PickOption[] {
		const professions = this.cultureEntry?.professions ?? [];
		return professions.map((profession, index) => ({
			value: String(index),
			label: profession.name,
		}));
	}

	get genolineOptions(): PickOption[] {
		return genolineTable.map((genoline, index) => ({
			value: String(index),
			label: genoline.name,
		}));
	}

	constructor() {
		let previousCultureName = this.cultureEntry?.name ?? null;

		$effect(() => {
			const currentName = this.cultureEntry?.name ?? null;

			if (previousCultureName !== null && previousCultureName !== currentName) {
				if (spectre.build.profession?.source === SOURCE.PICK) {
					this.profession.clearPick();
				}

				this.genoline.clear();
			}

			previousCultureName = currentName;
		});
	}
}
