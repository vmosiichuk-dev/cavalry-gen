import type { ArmorEntry } from './types';

const SPECTRE_CARAPACE: Omit<ArmorEntry, 'value'> = {
	name: 'Карапакс Спектра',
	slots: 1,
	features: ['Компактний'],
	specs: [
		{
			label: 'Цінність',
			value: 'Мотлох',
		},
		{
			label: 'Мобільність',
			value: '+1',
		},
	],
};

const INFANTRY_BRIGANDINE: Omit<ArmorEntry, 'value'> = {
	name: 'Піхотна бригантина',
	slots: 1,
	specs: [
		{
			label: 'Цінність',
			value: 'Мотлох',
		},
		{
			label: 'Мобільність',
			value: '+2',
		},
	],
};

export const armor: ArmorEntry[] = [
	{
		name: 'Немає',
		slots: 0,
		value: 1,
	},
	{
		...SPECTRE_CARAPACE,
		value: 2,
	},
	{
		...SPECTRE_CARAPACE,
		value: 3,
	},
	{
		...INFANTRY_BRIGANDINE,
		value: 4,
	},
	{
		...INFANTRY_BRIGANDINE,
		value: 5,
	},
	{
		name: 'Штурмовий карапакс',
		features: ['Герметичний', 'Парируючий'],
		slots: 2,
		value: 6,
		specs: [
			{
				label: 'Цінність',
				value: 'Дивина',
			},
			{
				label: 'Мобільність',
				value: '+2',
			},
		],
	},
];
