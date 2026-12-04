import type { WeaponEntry } from './types';

export const weapons: WeaponEntry[] = [
	{
		name: 'Котушковий револьвер',
		slots: 1,
		value: 1,
		features: ['Легке'],
		specs: [
			{
				label: 'Цінність',
				value: 'Мотлох',
			},
			{
				label: 'Дистанція',
				value: 'Ближня',
			},
			{
				label: 'Шкода',
				value: 'к6',
			},
		],
	},
	{
		name: 'Іонний розрядник',
		slots: 1,
		value: 2,
		features: ['Легке', 'Неорганічне'],
		specs: [
			{
				label: 'Цінність',
				value: 'Мотлох',
			},
			{
				label: 'Дистанція',
				value: 'Ближня',
			},
			{
				label: 'Шкода',
				value: 'к6',
			},
		],
	},
	{
		name: 'Котушковий карабін',
		slots: 2,
		value: 3,
		features: ['Основне'],
		specs: [
			{
				label: 'Цінність',
				value: 'Мотлох',
			},
			{
				label: 'Дистанція',
				value: 'Середня',
			},
			{
				label: 'Шкода',
				value: 'к8',
			},
		],
	},
	{
		name: 'Штурмовий віброклинок',
		slots: 1,
		value: 4,
		features: ['Легке'],
		specs: [
			{
				label: 'Цінність',
				value: 'Мотлох',
			},
			{
				label: 'Дистанція',
				value: 'Ближня',
			},
			{
				label: 'Шкода',
				value: 'к6/1',
			},
		],
	},
	{
		name: 'Магнітний дробовик',
		slots: 3,
		value: 5,
		features: ['Важке'],
		specs: [
			{
				label: 'Цінність',
				value: 'Дивина',
			},
			{
				label: 'Дистанція',
				value: 'Ближня',
			},
			{
				label: 'Шкода',
				value: '3к4',
			},
		],
	},
	{
		name: 'Ручний променевик',
		slots: 2,
		value: 6,
		features: ['Основне', 'Бронебійне'],
		specs: [
			{
				label: 'Цінність',
				value: 'Дивина',
			},
			{
				label: 'Дистанція',
				value: 'Середня',
			},
			{
				label: 'Шкода',
				value: 'к8',
			},
		],
	},
];
