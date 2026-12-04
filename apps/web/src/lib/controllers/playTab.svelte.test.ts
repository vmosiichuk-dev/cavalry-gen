import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { beforeEach, describe, expect, it } from 'vitest';
import { PlayTabController } from './playTab.svelte.js';

const createBuild = (overrides: Partial<SpectreBuild> = {}): SpectreBuild => ({
	stats: {
		som: { rolls: [3, 3, 3], total: 3 },
		mot: { rolls: [3, 3, 3], total: 3 },
		koh: { rolls: [3, 3, 3], total: 3 },
		tsil: { rolls: [3, 3, 3], total: 3 },
	},
	...overrides,
});

describe('PlayTabController', () => {
	let build: SpectreBuild;
	let saveCalls: SpectreBuild[];

	beforeEach(() => {
		build = createBuild();
		saveCalls = [];
	});

	function createController(initialBuild: SpectreBuild = build) {
		return new PlayTabController(
			() => initialBuild,
			(b) => {
				initialBuild = b;
				saveCalls.push(b);
			}
		);
	}

	describe('tracker clamps', () => {
		it('clamps mob adjustment by the mobility bounds', () => {
			const controller = createController();
			controller.adjustMob(10);
			expect(controller.mobBase + controller.boundedMobAdjustment).toBe(24);
			controller.adjustMob(-20);
			expect(controller.playState.mobAdjustment).toBe(-5);
		});

		it('clamps manual adjustment so base + adjustment stays in [8, 24]', () => {
			const controller = createController();
			controller.adjustMob(-10);
			expect(controller.playState.mobAdjustment).toBeGreaterThanOrEqual(-5);
			expect(controller.mobBase + controller.boundedMobAdjustment).toBeGreaterThanOrEqual(8);
			controller.adjustMob(20);
			expect(controller.playState.mobAdjustment).toBeLessThanOrEqual(8);
			expect(controller.mobBase + controller.boundedMobAdjustment).toBeLessThanOrEqual(24);
		});

		it('allows overload to push mobility below 8', () => {
			const overloadedBuild = createBuild({
				stats: {
					som: { rolls: [3, 3, 3], total: 3 },
					mot: { rolls: [1, 1, 1], total: 0 },
					koh: { rolls: [3, 3, 3], total: 3 },
					tsil: { rolls: [3, 3, 3], total: 3 },
				},
				equipment: [{ source: 'chosen', table: 'gear', name: 'Heavy load', slots: 10 }],
			});
			const controller = createController(overloadedBuild);
			controller.markEquipmentCarried(0);

			controller.adjustMob(-5);
			expect(controller.boundedMobAdjustment).toBe(-5);
			expect(controller.mobCurrent).toBeLessThan(8);
		});

		it('combines manual adjustment and overload in mobility modifier', () => {
			const overloadedBuild = createBuild({
				stats: {
					som: { rolls: [3, 3, 3], total: 3 },
					mot: { rolls: [3, 3, 3], total: 3 },
					koh: { rolls: [3, 3, 3], total: 3 },
					tsil: { rolls: [3, 3, 3], total: 3 },
				},
				equipment: [{ source: 'chosen', table: 'gear', name: 'Heavy load', slots: 10 }],
			});
			const controller = createController(overloadedBuild);
			controller.markEquipmentCarried(0);

			controller.adjustMob(-1);
			expect(controller.mobModifier).toBe(controller.mobAdjustment - controller.mobPenalty);
		});

		it('keeps backlash non-negative without an upper clamp on adjust', () => {
			const controller = createController();
			controller.adjustBacklash(20);
			expect(controller.playState.backlashCurrent).toBe(20);
			controller.adjustBacklash(-30);
			expect(controller.playState.backlashCurrent).toBe(0);
		});

		it('keeps backlash non-negative without an upper clamp', () => {
			const controller = createController();
			controller.setBacklash(99);
			expect(controller.playState.backlashCurrent).toBe(99);
			controller.setBacklash(-5);
			expect(controller.playState.backlashCurrent).toBe(0);
		});

		it('keeps resonance count non-negative without a rules cap', () => {
			const controller = createController();
			for (let i = 0; i < 10; i++) controller.addResonance();
			expect(controller.playState.resonanceCount).toBe(10);
			for (let i = 0; i < 20; i++) controller.removeResonance();
			expect(controller.playState.resonanceCount).toBe(0);
		});

		it('keeps dissonance count non-negative without a rules cap', () => {
			const controller = createController();
			for (let i = 0; i < 10; i++) controller.addDissonance();
			expect(controller.playState.dissonanceCount).toBe(10);
			for (let i = 0; i < 20; i++) controller.removeDissonance();
			expect(controller.playState.dissonanceCount).toBe(0);
		});

		it('clamps effective stats to [-2, 8]', () => {
			const controller = createController();
			for (let i = 0; i < 20; i++) controller.adjustStat('som', 1);
			expect(controller.effectiveStatTotal('som')).toBeLessThanOrEqual(8);
			for (let i = 0; i < 40; i++) controller.adjustStat('som', -1);
			expect(controller.effectiveStatTotal('som')).toBeGreaterThanOrEqual(-2);
		});

		it('clamps stat adjustments to keep effective totals bounded', () => {
			const controller = createController();
			controller.adjustStat('koh', 5);
			expect(controller.effectiveStatTotal('koh')).toBeLessThanOrEqual(8);
			controller.adjustStat('koh', -10);
			expect(controller.effectiveStatTotal('koh')).toBeGreaterThanOrEqual(-2);
		});

		it('keeps stkCurrent at or below dynamic stkMax', () => {
			const controller = createController();
			const max = controller.stkMax;
			controller.adjustStk(100);
			expect(controller.playState.stkCurrent).toBe(max);
		});

		it('never lets stkCurrent exceed the dynamic maximum', () => {
			const highSom = createBuild({
				stats: {
					som: { rolls: [6, 6, 6], total: 6 },
					mot: { rolls: [3, 3, 3], total: 3 },
					koh: { rolls: [3, 3, 3], total: 3 },
					tsil: { rolls: [3, 3, 3], total: 3 },
				},
			});
			const controller = createController(highSom);
			controller.adjustStk(100);
			expect(controller.playState.stkCurrent).toBe(controller.stkMax);
		});

		it('records failures beyond the maximum until the overflow is settled', () => {
			const controller = createController();
			const max = controller.alostasisMax;
			for (let i = 0; i < max; i++) controller.addAlostasisPhrase(`phrase ${i}`);
			expect(controller.alostasisCurrent).toBe(max);
			expect(controller.alostasisOverflow).toBe(0);

			controller.addAlostasisPhrase('over the top');
			expect(controller.alostasisCurrent).toBe(max + 1);
			expect(controller.alostasisOverflow).toBe(1);

			const converted = controller.convertOverflowToBacklash();
			expect(converted).toBe(1);
			expect(controller.alostasisCurrent).toBe(max);
			expect(controller.alostasisPhrases).not.toContain('phrase 0');
			expect(controller.alostasisPhrases).toContain('over the top');
			expect(controller.playState.backlashCurrent).toBe(1);
		});
	});

	describe('overload penalty on mobility', () => {
		it('applies the scaled overload penalty to mobility', () => {
			const overloadedBuild = createBuild({
				stats: {
					som: { rolls: [3, 3, 3], total: 3 },
					mot: { rolls: [3, 3, 3], total: 3 },
					koh: { rolls: [3, 3, 3], total: 3 },
					tsil: { rolls: [3, 3, 3], total: 3 },
				},
				equipment: [{ source: 'chosen', table: 'gear', name: 'Heavy load', slots: 10 }],
			});
			const controller = createController(overloadedBuild);
			controller.markEquipmentCarried(0);

			expect(controller.mobPenalty).toBe(2);
			expect(controller.mobBase).toBe(16);
			expect(controller.mobCurrent).toBe(14);
		});

		it('does not reduce motorics by overload', () => {
			const overloadedBuild = createBuild({
				stats: {
					som: { rolls: [3, 3, 3], total: 3 },
					mot: { rolls: [3, 3, 3], total: 3 },
					koh: { rolls: [3, 3, 3], total: 3 },
					tsil: { rolls: [3, 3, 3], total: 3 },
				},
				equipment: [{ source: 'chosen', table: 'gear', name: 'Heavy load', slots: 10 }],
			});
			const controller = createController(overloadedBuild);
			controller.markEquipmentCarried(0);

			expect(controller.effectiveStatTotal('mot')).toBe(3);
		});
	});

	describe('alostasis', () => {
		it('keeps current in sync with the phrases list', () => {
			const controller = createController();
			controller.addAlostasisPhrase('first');
			controller.addAlostasisPhrase('second');
			expect(controller.alostasisCurrent).toBe(controller.alostasisPhrases.length);
			controller.spendAlostasis(1);
			expect(controller.alostasisPhrases).toEqual(['second']);
			expect(controller.alostasisCurrent).toBe(1);
		});

		it('normalizes legacy desynced data on init', () => {
			const legacy = createBuild({
				playState: {
					alostasisCurrent: 1,
					alostasisPhrases: ['a', 'b', 'c'],
				} as SpectreBuild['playState'],
			});
			const controller = createController(legacy);
			expect(controller.alostasisCurrent).toBe(controller.alostasisPhrases.length);
		});

		it('converts legacy overflow on init and moves it to backlash', () => {
			const legacy = createBuild({
				playState: {
					alostasisCurrent: 9,
					alostasisPhrases: ['a', 'b', 'c', 'd', 'e', 'f'],
				} as SpectreBuild['playState'],
			});
			const controller = createController(legacy);
			const max = controller.alostasisMax;
			expect(controller.alostasisCurrent).toBe(max);
			expect(controller.alostasisPhrases.length).toBe(max);
			expect(controller.playState.backlashCurrent).toBe(6 - max);
		});

		it('converts overflow oldest-first and never double counts', () => {
			const controller = createController();
			const max = controller.alostasisMax;
			for (let i = 0; i < max; i++) controller.addAlostasisPhrase(`phrase ${i}`);
			controller.addAlostasisPhrase('newest');
			controller.addAlostasisPhrase('newer');

			const converted = controller.convertOverflowToBacklash();
			expect(converted).toBe(2);
			expect(controller.alostasisPhrases).toEqual(['phrase 2', 'phrase 3', 'newest', 'newer']);
			expect(controller.playState.backlashCurrent).toBe(2);

			expect(controller.convertOverflowToBacklash()).toBe(0);
			expect(controller.playState.backlashCurrent).toBe(2);
		});

		it('converts all failures to backlash on demand', () => {
			const controller = createController();
			controller.addAlostasisPhrase('a');
			controller.addAlostasisPhrase('b');
			const converted = controller.convertAllToBacklash();
			expect(converted).toBe(2);
			expect(controller.alostasisPhrases).toEqual([]);
			expect(controller.alostasisCurrent).toBe(0);
			expect(controller.playState.backlashCurrent).toBe(2);
			expect(controller.convertAllToBacklash()).toBe(0);
		});

		it('floors alostasis max at 1 when integrity is non-positive', () => {
			const controller = createController();
			for (let i = 0; i < 10; i++) controller.adjustStat('tsil', -1);
			expect(controller.alostasisMax).toBeGreaterThanOrEqual(1);
		});

		it('converts the excess after an integrity decrease', () => {
			const controller = createController();
			const max = controller.alostasisMax;
			for (let i = 0; i < max; i++) controller.addAlostasisPhrase(`phrase ${i}`);

			controller.adjustStat('tsil', -1);
			expect(controller.alostasisMax).toBe(max - 1);
			expect(controller.alostasisOverflow).toBe(1);

			const converted = controller.convertOverflowToBacklash();
			expect(converted).toBe(1);
			expect(controller.alostasisCurrent).toBe(max - 1);
			expect(controller.alostasisPhrases).toEqual(['phrase 1', 'phrase 2', 'phrase 3']);
			expect(controller.playState.backlashCurrent).toBe(1);
		});

		it('reports the maximum preview for an integrity decrease', () => {
			const controller = createController();
			const before = controller.alostasisMax;
			expect(controller.previewAlostasisMax(-1)).toBe(before - 1);
			expect(controller.previewAlostasisMax(1)).toBe(before + 1);
		});

		it('treats an out-of-range spend as a no-op', () => {
			const controller = createController();
			controller.addAlostasisPhrase('a');
			controller.spendAlostasis(5);
			expect(controller.alostasisPhrases).toEqual(['a']);
			expect(controller.alostasisCurrent).toBe(1);
		});
	});
});
