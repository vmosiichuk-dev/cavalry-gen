import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { describe, expect, it } from 'vitest';
import {
	computeOverload,
	genolineIndexForRoll,
	getAppearanceEntry,
	getCapacity,
	getCultureEntry,
	getDisplayName,
	getFormationEntry,
	getGenolineEntry,
	getNameEntry,
	getPathEntry,
	getProfessionEntry,
	getSquireDisplayName,
	getSquireNameEntry,
	getTalismanEntry,
	professionIndexForRoll,
} from './buildEntries.js';

const BUILD: SpectreBuild = {
	formation: 'vykuvanyi',
	path: { source: 'roll', value: 2 },
	culture: { source: 'roll', value: [3, 4] },
	profession: { source: 'pick', value: 2 },
	genoline: { source: 'roll', value: 5 },
	spectreName: { source: 'roll', value: 24 },
	appearance: { source: 'roll', value: 7 },
	talisman: { source: 'roll', value: 13 },
	gender: 'female',
};

describe('buildEntries', () => {
	describe('culture / profession / genoline', () => {
		it('resolves a rolled culture by 2d6 sum', () => {
			const entry = getCultureEntry(BUILD);
			expect(entry?.name).toBe('Простолюд');
		});

		it('resolves a picked culture by table index', () => {
			const build: SpectreBuild = { culture: { source: 'pick', value: 0 } };
			const entry = getCultureEntry(build);
			expect(entry).not.toBeNull();
		});

		it('returns null when culture is missing', () => {
			expect(getCultureEntry({})).toBeNull();
		});

		it('resolves a picked profession within the culture', () => {
			const entry = getProfessionEntry(BUILD);
			expect(entry?.name).toBe('Робітник мегафабрики');
		});

		it('resolves a rolled profession for a 4-entry culture', () => {
			const build: SpectreBuild = {
				culture: { source: 'pick', value: 0 },
				profession: { source: 'roll', value: 1 },
			};
			const entry = getProfessionEntry(build);
			expect(entry).not.toBeNull();
		});

		it('resolves genoline by roll bands', () => {
			const entry = getGenolineEntry({ genoline: { source: 'roll', value: 5 } });
			expect(entry?.name).toBe('Комбайн Заріакс');
		});
	});

	describe('formation / path', () => {
		it('resolves formation by key', () => {
			expect(getFormationEntry(BUILD)?.name).toBe('Викуваний');
		});

		it('resolves path by 1-based index', () => {
			expect(getPathEntry(BUILD)?.name).toBe(getFormationEntry(BUILD)?.paths[1].name);
		});
	});

	describe('name / appearance / talisman', () => {
		it('prefers the name override', () => {
			expect(getDisplayName({ ...BUILD, nameOverride: 'Оріон' })).toBe('Оріон');
		});

		it('uses the gendered table name', () => {
			const name = getDisplayName(BUILD);
			expect(name).toBe(getNameEntry(BUILD)?.female);
		});

		it('falls back for missing name', () => {
			expect(getDisplayName({})).toBe('—');
			expect(getDisplayName({}, 'fallback')).toBe('fallback');
		});

		it('resolves appearance and talisman by value', () => {
			expect(getAppearanceEntry({ appearance: { source: 'roll', value: 7 } })?.trait).toBe(
				'Бойові маркування на склері'
			);
			expect(getTalismanEntry({ talisman: { source: 'roll', value: 1 } })?.name).toBe(
				'Муміфікований палець немовляти-пророка'
			);
		});

		it('resolves squire name using squire gender', () => {
			const build: SpectreBuild = {
				squireName: { source: 'roll', value: 24 },
				squireGender: 'male',
			};
			expect(getSquireDisplayName(build)).toBe(getSquireNameEntry(build)?.male);
		});

		it('prefers the squire name override', () => {
			expect(
				getSquireDisplayName({
					squireName: { source: 'roll', value: 24 },
					squireNameOverride: 'Джек',
				})
			).toBe('Джек');
		});

		it('falls back for missing squire name', () => {
			expect(getSquireDisplayName({})).toBe('—');
			expect(getSquireDisplayName({}, 'не відомо')).toBe('не відомо');
		});
	});

	describe('index mappers', () => {
		it('maps d6 rolls for 4-profession cultures', () => {
			expect(professionIndexForRoll(1, 4)).toBe(0);
			expect(professionIndexForRoll(2, 4)).toBe(0);
			expect(professionIndexForRoll(3, 4)).toBe(1);
			expect(professionIndexForRoll(5, 4)).toBe(2);
			expect(professionIndexForRoll(6, 4)).toBe(3);
		});

		it('maps d6 rolls for other culture sizes', () => {
			expect(professionIndexForRoll(3, 5)).toBe(2);
			expect(professionIndexForRoll(7, 5)).toBeNull();
		});

		it('maps genoline rolls into 3 bands', () => {
			expect(genolineIndexForRoll(1)).toBe(0);
			expect(genolineIndexForRoll(3)).toBe(0);
			expect(genolineIndexForRoll(4)).toBe(1);
			expect(genolineIndexForRoll(6)).toBe(2);
		});
	});

	describe('capacity / overload', () => {
		it('maps СОМ to capacity per rulebook tiers', () => {
			expect(getCapacity(0)).toBe(8);
			expect(getCapacity(2)).toBe(8);
			expect(getCapacity(3)).toBe(10);
			expect(getCapacity(4)).toBe(10);
			expect(getCapacity(5)).toBe(12);
			expect(getCapacity(6)).toBe(12);
		});

		it('computes overload: +1 for first excess slot, +1 per next 2', () => {
			expect(computeOverload(0)).toBe(0);
			expect(computeOverload(-2)).toBe(0);
			expect(computeOverload(1)).toBe(1);
			expect(computeOverload(2)).toBe(1);
			expect(computeOverload(3)).toBe(2);
			expect(computeOverload(4)).toBe(2);
			expect(computeOverload(5)).toBe(3);
			expect(computeOverload(6)).toBe(3);
		});

		it('matches the rulebook example (Сонцежер, 13 СЛ, Винищувач ємністю 10 → перевантаження 2)', () => {
			expect(computeOverload(13 - 10)).toBe(2);
		});
	});
});
