import type { SpectreBuild } from '@cavalry-gen/shared-types';

export const memoryPrompts = [
	'Як ви потрапили в Спис?',
	'Якою була ваша перша синхронізація?',
	'Заради чого ви продовжуєте?',
	'На що ви готові піти заради цього?',
	'Чого ви найбільше боїтеся?',
] as const;

export const STRIZH_CULTURE_NAME = 'Вільнороджені Стрижня';

export const NO_PORTRAIT_PATH = '/images/spectre-enigma.jpg';

const PORTRAIT_PATHS = {
	male: Array.from({ length: 8 }, (_, i) => `/images/spectre-male-${i}.jpg`),
	female: Array.from({ length: 8 }, (_, i) => `/images/spectre-female-${i}.jpg`),
	androgyne: Array.from({ length: 8 }, (_, i) => `/images/spectre-androgyne-${i}.jpg`),
} as const;

export const getVisiblePortraits = (gender: SpectreBuild['gender']): readonly string[] => {
	const { male, female, androgyne } = PORTRAIT_PATHS;

	if (gender === 'male') return male;
	if (gender === 'female') return female;
	return androgyne;
};

export const GENERATOR_STEPS = [
	{ label: 'Характеристики', en: 'Characteristics' },
	{ label: 'Становлення', en: 'Formation' },
	{ label: 'Походження', en: 'Origin' },
	{ label: 'Спорядження', en: 'Equipment' },
	{ label: 'Особисті деталі', en: 'Personal Details' },
	{ label: 'Спогади', en: 'Memories' },
	{ label: 'Підсумок', en: 'Summary' },
] as const;

export const TOTAL_STEPS = GENERATOR_STEPS.length;

export const FORMATION_TICK_MAP = [
	{ raw: 0, pos: 0 },
	{ raw: 0.001, pos: 25 },
	{ raw: 0.005, pos: 50 },
	{ raw: 0.05, pos: 75 },
	{ raw: 0.2, pos: 100 },
] as const;

export const FORMATIONS = {
	SPADKOEMETS: 'spadkoemets',
	POSVIACHENYI: 'posviachenyi',
	PROBUDZHENYI: 'probudzhenyi',
	VYKUVANYI: 'vykuvanyi',
} as const;

export const FORMATION_CHART_DATA = [
	{ key: FORMATIONS.SPADKOEMETS, lower: 0, mean: 0.0004, upper: 0.001 },
	{ key: FORMATIONS.POSVIACHENYI, lower: 0.005, mean: 0.0075, upper: 0.01 },
	{ key: FORMATIONS.PROBUDZHENYI, lower: 0.01, mean: 0.03, upper: 0.05 },
	{ key: FORMATIONS.VYKUVANYI, lower: 0.05, mean: 0.125, upper: 0.2 },
] as const;

export const FORMATION_Y_TICKS = [
	{ label: '0.2%', raw: 0.2 },
	{ label: '0.05%', raw: 0.05 },
	{ label: '0.005%', raw: 0.005 },
	{ label: '0.001%', raw: 0.001 },
] as const;

export const FORMATION_SHORT_LABELS = {
	[FORMATIONS.SPADKOEMETS]: 'Спадк.',
	[FORMATIONS.POSVIACHENYI]: 'Посвяч.',
	[FORMATIONS.PROBUDZHENYI]: 'Пробуд.',
	[FORMATIONS.VYKUVANYI]: 'Викув.',
};

export const FORMATION_CHART_EDGES = {
	[FORMATIONS.SPADKOEMETS]: {
		barHeight: 15,
		whiskerBottom: 5,
		whiskerHeight: 20,
	},
	[FORMATIONS.POSVIACHENYI]: {
		whiskerBottom: 47,
		whiskerHeight: 7.5,
	},
};
