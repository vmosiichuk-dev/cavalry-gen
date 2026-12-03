import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { namesTable } from '@cavalry-gen/shared-types';
import { lookupDiceRoll } from './tables.js';

export const resolveSpectreName = (build: SpectreBuild): string => {
	if (build.nameOverride?.trim()) return build.nameOverride;
	const name = build.spectreName;
	if (name === undefined) return 'Новий Спектр';

	const entry =
		name.source === 'pick'
			? (namesTable[name.value] ?? null)
			: lookupDiceRoll(namesTable, name.value);
	if (!entry) return 'Новий Спектр';
	if (build.gender === 'female') return entry.female;
	if (build.gender === 'male') return entry.male;
	return entry.general;
};
