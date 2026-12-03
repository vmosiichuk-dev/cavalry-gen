import { describe, expect, it } from 'vitest';
import {
	applyRowStagger,
	type DieUnit,
	packIntoRows,
	ROW_CAPACITY,
	SLOT_COST,
} from './diceLayout.js';

type Cube = { key: string };

const unit = (keys: string[], cost: number): DieUnit<Cube> => ({
	cubes: keys.map((key) => ({ key })),
	cost,
});

const cubes = (count: number, cost: number): DieUnit<Cube>[] =>
	Array.from({ length: count }, (_, i) => unit([`d${i}`], cost));

describe('packIntoRows', () => {
	it('returns no rows for an empty batch', () => {
		expect(packIntoRows([])).toEqual([]);
	});

	it('packs d6/d3 cubes three per row', () => {
		const rows = packIntoRows(cubes(12, SLOT_COST.cube));
		expect(rows).toHaveLength(4);
		expect(rows.every((row) => row.length === 3)).toBe(true);
	});

	it('handles counts that are not a multiple of the row size', () => {
		expect(packIntoRows(cubes(1, SLOT_COST.cube)).map((r) => r.length)).toEqual([1]);
		expect(packIntoRows(cubes(3, SLOT_COST.cube)).map((r) => r.length)).toEqual([3]);
		expect(packIntoRows(cubes(4, SLOT_COST.cube)).map((r) => r.length)).toEqual([3, 1]);
		expect(packIntoRows(cubes(7, SLOT_COST.cube)).map((r) => r.length)).toEqual([3, 3, 1]);
	});

	it('packs d20 dice two per row', () => {
		const rows = packIntoRows(cubes(12, SLOT_COST.d20));
		expect(rows).toHaveLength(6);
		expect(rows.every((row) => row.length === 2)).toBe(true);
	});

	it('gives every d66 pair its own row without splitting it', () => {
		const pairs = Array.from({ length: 12 }, (_, i) =>
			unit([`${i}-tens`, `${i}-ones`], SLOT_COST.d66Pair)
		);
		const rows = packIntoRows(pairs);
		expect(rows).toHaveLength(12);
		expect(rows.every((row) => row.length === 2)).toBe(true);
		expect(rows[0].map((c) => c.key)).toEqual(['0-tens', '0-ones']);
		expect(rows[11].map((c) => c.key)).toEqual(['11-tens', '11-ones']);
	});

	it('never splits a d66 pair across a row boundary', () => {
		const rows = packIntoRows([
			unit(['a'], SLOT_COST.cube),
			unit(['b'], SLOT_COST.cube),
			unit(['pair-tens', 'pair-ones'], SLOT_COST.d66Pair),
		]);
		expect(rows.map((row) => row.map((c) => c.key))).toEqual([
			['a', 'b'],
			['pair-tens', 'pair-ones'],
		]);
	});

	it('preserves flat cube order (d66 tens/ones reading order)', () => {
		const units = [
			unit(['a'], SLOT_COST.cube),
			unit(['tens', 'ones'], SLOT_COST.d66Pair),
			unit(['b'], SLOT_COST.cube),
			unit(['c'], SLOT_COST.cube),
			unit(['d'], SLOT_COST.cube),
		];
		expect(
			packIntoRows(units)
				.flat()
				.map((c) => c.key)
		).toEqual(['a', 'tens', 'ones', 'b', 'c', 'd']);
	});

	it('never exceeds the row capacity', () => {
		for (const row of packIntoRows(cubes(12, SLOT_COST.d20))) {
			expect(row.length * SLOT_COST.d20).toBeLessThanOrEqual(ROW_CAPACITY);
		}
	});

	it('respects a custom capacity and keeps the physical cube count', () => {
		const rows = packIntoRows(cubes(5, SLOT_COST.cube), 4);
		expect(rows.map((r) => r.length)).toEqual([2, 2, 1]);
		expect(rows.flat()).toHaveLength(5);
	});

	it('keeps an oversized unit in one row rather than splitting it', () => {
		const rows = packIntoRows([unit(['tens', 'ones'], 10)]);
		expect(rows.map((row) => row.map((c) => c.key))).toEqual([['tens', 'ones']]);
	});
});

describe('applyRowStagger', () => {
	const timed = (rows: number[][]) => rows.map((row) => row.map((delay) => ({ delay })));

	it('leaves an empty batch untouched', () => {
		expect(applyRowStagger([], 0.35, 1.8)).toEqual([]);
	});

	it('leaves a single-row batch untouched (per-die stagger preserved)', () => {
		const rows = timed([[0.35, 1.85, 3.35]]);
		expect(applyRowStagger(rows, 0.35, 1.8)).toBe(rows);
	});

	it('starts every row only after the previous row has finished', () => {
		const rows = timed([
			[0, 0, 0],
			[0, 0, 0],
			[0, 0, 0],
			[0, 0, 0],
		]);
		const staggered = applyRowStagger(rows, 0.35, 1.8);
		expect(staggered.map((row) => row[0].delay)).toEqual([0.35, 2.15, 3.95, 5.75]);
		// A die takes 1.55s (0.15s kick + 1.4s tumble) — no overlap.
		for (let i = 1; i < staggered.length; i++) {
			expect(staggered[i][0].delay).toBeGreaterThanOrEqual(staggered[i - 1][0].delay + 1.55);
		}
	});

	it('gives all dice in a row the same delay (d66 pair lands together)', () => {
		const rows = timed([
			[0, 0],
			[0, 0],
		]);
		const staggered = applyRowStagger(rows, 0.35, 1.8);
		expect(staggered[0].map((d) => d.delay)).toEqual([0.35, 0.35]);
		expect(staggered[1].map((d) => d.delay)).toEqual([2.15, 2.15]);
	});

	it('does not mutate the input rows', () => {
		const rows = timed([
			[9, 9],
			[9, 9],
		]);
		applyRowStagger(rows, 0.35, 1.8);
		expect(rows).toEqual(
			timed([
				[9, 9],
				[9, 9],
			])
		);
	});
});
