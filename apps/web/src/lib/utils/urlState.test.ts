import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { describe, expect, it } from 'vitest';
import { decodeBuild, encodeBuild } from './urlState.js';

const FULL_BUILD: SpectreBuild = {
	step: 4,
	stats: {
		som: { rolls: [3, 5, 6], total: 3 },
		mot: { rolls: [4, 4, 1], total: 2 },
		koh: { rolls: [2, 2, 6], total: 2 },
		tsil: { rolls: [5, 3, 3], total: 1 },
	},
	formation: 'vykuvanyi',
	path: { source: 'roll', value: 2 },
	culture: { source: 'roll', value: [3, 4] },
	profession: { source: 'pick', value: 2 },
	genoline: { source: 'roll', value: 5 },
	equipment: [
		{ source: 'roll', table: 'armor', roll: 4, name: 'Піхотна бригантина', slots: 1 },
		{ source: 'physical', table: 'weapons', roll: 3, name: 'Котушковий карабін', slots: 2 },
		{ source: 'chosen', table: 'gear', name: 'Мультиспектральний візор', slots: 1 },
	],
	spectreName: { source: 'roll', value: 24 },
	appearance: { source: 'roll', value: 7 },
	talisman: { source: 'roll', value: 13 },
	gender: 'female',
	portrait: '/images/spectre-androgyne-3.jpg',
	nameOverride: 'Оріон',
	playerName: 'Володар',
	squireName: { source: 'roll', value: 24 },
	squireNameOverride: 'Джек',
	squireGender: 'male',
	memories: ['спогад 1', 'спогад 2'],
	maxVisitedStep: 7,
};

describe('urlState (build codec)', () => {
	describe('encodeBuild', () => {
		it('encodes step as a plain number', () => {
			const params = encodeBuild({ step: 4 });
			expect(params.get('step')).toBe('4');
		});

		it('encodes stats as 3-digit roll strings', () => {
			const params = encodeBuild({ stats: FULL_BUILD.stats });
			expect(params.get('som')).toBe('356');
			expect(params.get('mot')).toBe('441');
			expect(params.get('koh')).toBe('226');
			expect(params.get('tsil')).toBe('533');
		});

		it('encodes formation as its table index', () => {
			const params = encodeBuild({ formation: 'vykuvanyi' });
			expect(params.get('formation')).toBe('3');
		});

		it('encodes rolled culture as mode.value', () => {
			const params = encodeBuild({ culture: { source: 'roll', value: [3, 4] } });
			expect(params.get('culture')).toBe('0.34');
		});

		it('encodes picked culture as mode.value', () => {
			const params = encodeBuild({ culture: { source: 'pick', value: 7 } });
			expect(params.get('culture')).toBe('1.7');
		});

		it('encodes profession and genoline as mode.value', () => {
			const params = encodeBuild({
				profession: { source: 'pick', value: 2 },
				genoline: { source: 'roll', value: 5 },
			});
			expect(params.get('profession')).toBe('1.2');
			expect(params.get('genoline')).toBe('0.5');
		});

		it('encodes equipment items as source.table.value segments', () => {
			const params = encodeBuild({ equipment: FULL_BUILD.equipment });
			// roll armor d6 at 4 → 0.0.4; physical weapons 3 → 1.1.3; chosen gear entry 0 → 2.2.0
			expect(params.get('equipment')).toBe('0.0.4-1.1.3-2.2.0');
		});

		it('encodes name, appearance, talisman, gender, portrait', () => {
			const params = encodeBuild({
				spectreName: { source: 'roll', value: 24 },
				appearance: { source: 'roll', value: 7 },
				talisman: { source: 'pick', value: 13 },
				gender: 'female',
				portrait: '/images/spectre-androgyne-3.jpg',
			});
			expect(params.get('spectreName')).toBe('0.24');
			expect(params.get('appearance')).toBe('0.7');
			expect(params.get('talisman')).toBe('1.13');
			expect(params.get('gender')).toBe('1');
			expect(params.get('portrait')).toBe('2.3');
		});

		it('encodes short string fields and squire metadata', () => {
			const params = encodeBuild({
				nameOverride: 'Оріон',
				playerName: 'Хтось',
				squireName: { source: 'roll', value: 24 },
				squireNameOverride: 'Джек',
				squireGender: 'male',
			});
			expect(params.get('nameOverride')).toBe('Оріон');
			expect(params.get('playerName')).toBe('Хтось');
			expect(params.get('squireName')).toBe('0.24');
			expect(params.get('squireNameOverride')).toBe('Джек');
			expect(params.get('squireGender')).toBe('0');
		});

		it('excludes memories, playState, savedSpectreId and maxVisitedStep', () => {
			const params = encodeBuild(FULL_BUILD);
			expect(params.get('memories')).toBeNull();
			expect(params.get('playState')).toBeNull();
			expect(params.get('savedSpectreId')).toBeNull();
			expect(params.get('maxVisitedStep')).toBeNull();
		});

		it('skips out-of-range values', () => {
			const params = encodeBuild({
				step: 99,
				path: { source: 'roll', value: 8 },
				appearance: { source: 'roll', value: 25 },
				spectreName: { source: 'roll', value: 20 },
			});
			expect(params.get('step')).toBeNull();
			expect(params.get('path')).toBeNull();
			expect(params.get('appearance')).toBeNull();
			expect(params.get('spectreName')).toBeNull();
		});
	});

	describe('decodeBuild', () => {
		it('round-trips the full encoded build', () => {
			const params = encodeBuild(FULL_BUILD);
			const decoded = decodeBuild(params);

			expect(decoded).toEqual({
				step: 4,
				stats: FULL_BUILD.stats,
				formation: 'vykuvanyi',
				path: { source: 'roll', value: 2 },
				culture: { source: 'roll', value: [3, 4] },
				profession: { source: 'pick', value: 2 },
				genoline: { source: 'roll', value: 5 },
				equipment: FULL_BUILD.equipment,
				spectreName: { source: 'roll', value: 24 },
				appearance: { source: 'roll', value: 7 },
				talisman: { source: 'roll', value: 13 },
				gender: 'female',
				portrait: '/images/spectre-androgyne-3.jpg',
				nameOverride: 'Оріон',
				playerName: 'Володар',
				squireName: { source: 'roll', value: 24 },
				squireNameOverride: 'Джек',
				squireGender: 'male',
			});
		});

		it('recomputes stat bonus and total from rolls', () => {
			const decoded = decodeBuild(new URLSearchParams('som=356'));
			expect(decoded.stats?.som).toEqual({ rolls: [3, 5, 6], total: 3 });
		});

		it('rejects malformed stat rolls', () => {
			const decoded = decodeBuild(new URLSearchParams('som=510'));
			expect(decoded.stats?.som).toBeUndefined();
		});

		it('rejects out-of-range formation index', () => {
			const decoded = decodeBuild(new URLSearchParams('formation=9'));
			expect(decoded.formation).toBeUndefined();
		});

		it('rejects invalid rolled culture', () => {
			expect(decodeBuild(new URLSearchParams('culture=0.20')).culture).toBeUndefined();
			expect(decodeBuild(new URLSearchParams('culture=1.9')).culture).toBeUndefined();
		});

		it('decodes picked culture', () => {
			expect(decodeBuild(new URLSearchParams('culture=1.7')).culture).toEqual({
				source: 'pick',
				value: 7,
			});
		});

		it('rejects invalid equipment segments', () => {
			expect(decodeBuild(new URLSearchParams('equipment=0.0.42')).equipment).toBeUndefined();
			expect(decodeBuild(new URLSearchParams('equipment=2.0.99')).equipment).toBeUndefined();
			expect(decodeBuild(new URLSearchParams('equipment=9.0.1')).equipment).toBeUndefined();
		});

		it('rejects a d66 name with a zero digit', () => {
			expect(decodeBuild(new URLSearchParams('spectreName=0.20')).spectreName).toBeUndefined();
			expect(decodeBuild(new URLSearchParams('spectreName=0.34')).spectreName).toEqual({
				source: 'roll',
				value: 34,
			});
		});

		it('rejects invalid portrait encoding', () => {
			expect(decodeBuild(new URLSearchParams('portrait=9.1')).portrait).toBeUndefined();
		});

		it('decodes string fields', () => {
			const decoded = decodeBuild(new URLSearchParams('nameOverride=Оріон&playerName=Хтось'));
			expect(decoded.nameOverride).toBe('Оріон');
			expect(decoded.playerName).toBe('Хтось');
		});

		it('returns empty object for empty params', () => {
			expect(decodeBuild(new URLSearchParams())).toEqual({});
		});
	});
});
