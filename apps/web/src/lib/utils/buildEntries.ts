import type {
	AppearanceEntry,
	CultureEntry,
	FormationType,
	GenolineEntry,
	NameEntry,
	Path,
	Profession,
	SpectreBuild,
	TalismanEntry,
} from '@cavalry-gen/shared-types';
import {
	appearanceTable,
	CAPACITY_TIERS,
	cultureTable,
	formationTable,
	genolineTable,
	namesTable,
	SOURCE,
	talismanTable,
} from '@cavalry-gen/shared-types';
import { STRIZH_CULTURE_NAME } from '$lib/constants/spectre.js';
import { lookup2d6 } from './tables.js';

export const professionIndexForRoll = (roll: number, count: number): number | null => {
	if (count === 4) {
		if (roll <= 2) return 0;
		if (roll <= 4) return 1;
		if (roll === 5) return 2;
		return 3;
	}

	if (roll >= 1 && roll <= count) return roll - 1;
	return null;
};

export const genolineIndexForRoll = (roll: number): number => {
	if (roll <= 3) return 0;
	if (roll <= 5) return 1;
	return 2;
};

export const getCultureEntry = (build: SpectreBuild): CultureEntry | null => {
	const culture = build.culture;
	if (!culture) return null;

	if (culture.source === SOURCE.PICK) {
		return cultureTable[culture.value] ?? null;
	}

	const sum = culture.value[0] + culture.value[1];
	return lookup2d6(cultureTable, sum);
};

export const getProfessionEntry = (build: SpectreBuild): Profession | null => {
	const professions = getCultureEntry(build)?.professions;
	const profession = build.profession;
	if (!professions || !profession) return null;

	if (profession.source === SOURCE.PICK) {
		return professions[profession.value] ?? null;
	}

	const index = professionIndexForRoll(profession.value, professions.length);
	return index === null ? null : (professions[index] ?? null);
};

export const getGenolineEntry = (build: SpectreBuild): GenolineEntry | null => {
	const genoline = build.genoline;
	if (!genoline) return null;

	if (genoline.source === SOURCE.PICK) {
		return genolineTable[genoline.value] ?? null;
	}

	return genolineTable[genolineIndexForRoll(genoline.value)] ?? null;
};

export const isStrizhBorn = (build: SpectreBuild): boolean =>
	getCultureEntry(build)?.name === STRIZH_CULTURE_NAME;

export const getFormationEntry = (build: SpectreBuild): FormationType | null =>
	formationTable.find((entry) => entry.key === build.formation) ?? null;

export const getPathEntry = (build: SpectreBuild): Path | null => {
	const formation = getFormationEntry(build);
	const path = build.path;
	if (!formation || !path) return null;

	if (path.source === SOURCE.PICK) return formation.paths[path.value] ?? null;

	return formation.paths[path.value - 1] ?? null;
};

const getNameIndex = (value: number): number | null => {
	const idx = namesTable.findIndex((entry) => entry.value === value);
	return idx < 0 ? null : idx;
};

export const getNameEntry = (build: SpectreBuild): NameEntry | null => {
	const name = build.spectreName;
	if (!name) return null;

	if (name.source === SOURCE.PICK) return namesTable[name.value] ?? null;

	const idx = getNameIndex(name.value);
	return idx === null ? null : (namesTable[idx] ?? null);
};

export const getDisplayName = (build: SpectreBuild, fallback = '—'): string => {
	if (build.nameOverride) return build.nameOverride;
	const entry = getNameEntry(build);
	if (!entry) return fallback;
	if (build.gender === 'female') return entry.female;
	if (build.gender === 'male') return entry.male;
	return entry.general;
};

export const getSquireNameEntry = (build: SpectreBuild): NameEntry | null => {
	const name = build.squireName;
	if (!name) return null;

	if (name.source === SOURCE.PICK) return namesTable[name.value] ?? null;

	const idx = getNameIndex(name.value);
	return idx === null ? null : (namesTable[idx] ?? null);
};

export const getSquireDisplayName = (build: SpectreBuild, fallback = '—'): string => {
	if (build.squireNameOverride) return build.squireNameOverride;
	const entry = getSquireNameEntry(build);
	if (!entry) return fallback;
	const gender = build.squireGender ?? 'male';
	if (gender === 'female') return entry.female;
	if (gender === 'male') return entry.male;
	return entry.general;
};

export const getCapacity = (somTotal: number): number => {
	for (const tier of CAPACITY_TIERS) {
		if (somTotal <= tier.somMax) return tier.capacity;
	}

	return CAPACITY_TIERS[CAPACITY_TIERS.length - 1].capacity;
};

/** Навантаження: +1 за перший СЛ понад Місткість, +1 за кожні наступні зайняті 2 СЛ. */
export const computeOverload = (excessSlots: number): number => {
	if (excessSlots <= 0) return 0;
	return 1 + Math.floor((excessSlots - 1) / 2);
};

export const getAppearanceEntry = (build: SpectreBuild): AppearanceEntry | null => {
	const appearance = build.appearance;
	if (!appearance) return null;

	if (appearance.source === SOURCE.PICK) return appearanceTable[appearance.value] ?? null;

	const idx = appearanceTable.findIndex((entry) => entry.value === appearance.value);
	return idx === null ? null : (appearanceTable[idx] ?? null);
};

export const getTalismanEntry = (build: SpectreBuild): TalismanEntry | null => {
	const talisman = build.talisman;
	if (!talisman) return null;

	if (talisman.source === SOURCE.PICK) return talismanTable[talisman.value] ?? null;

	const idx = talismanTable.findIndex((entry) => entry.value === talisman.value);
	return idx === null ? null : (talismanTable[idx] ?? null);
};
