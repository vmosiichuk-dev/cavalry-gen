export const FORMATION_TYPES = {
	SPADKOEMETS: 'spadkoemets',
	POSVIACHENYI: 'posviachenyi',
	PROBUZHENYI: 'probudzhenyi',
	VYKUVANYI: 'vykuvanyi',
} as const;

export type FormationKey = (typeof FORMATION_TYPES)[keyof typeof FORMATION_TYPES];

export type ChartColumn = {
	key: FormationKey;
	name: string;
	barHeight: number;
	whiskerHeight: number;
	whiskerBottom: number;
};

export type ChartTick = {
	label: string;
	pos: number;
};

export const GENDERS = {
	MALE: 'male',
	FEMALE: 'female',
	OTHER: 'other',
} as const;

export type Gender = (typeof GENDERS)[keyof typeof GENDERS];
