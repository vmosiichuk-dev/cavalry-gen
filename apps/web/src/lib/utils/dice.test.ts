import { describe, expect, it } from 'vitest';
import { rollD6, rollD66, rollD20, roll3d6, rollN } from './dice.js';

describe('dice utilities', () => {
	describe('rollD6', () => {
		it('returns a value between 1 and 6', () => {
			const result = rollD6();
			expect(result).toBeGreaterThanOrEqual(1);
			expect(result).toBeLessThanOrEqual(6);
		});
	});

	describe('rollD66', () => {
		it('returns a value between 11 and 66', () => {
			const result = rollD66();
			expect(result).toBeGreaterThanOrEqual(11);
			expect(result).toBeLessThanOrEqual(66);
		});

		it('never produces values with a 0 digit (e.g. 10, 20, 30)', () => {
			for (let i = 0; i < 100; i++) {
				const result = rollD66();
				const tens = Math.floor(result / 10);
				const ones = result % 10;
				expect(tens).toBeGreaterThanOrEqual(1);
				expect(tens).toBeLessThanOrEqual(6);
				expect(ones).toBeGreaterThanOrEqual(1);
				expect(ones).toBeLessThanOrEqual(6);
			}
		});
	});

	describe('rollD20', () => {
		it('returns a value between 1 and 20', () => {
			const result = rollD20();
			expect(result).toBeGreaterThanOrEqual(1);
			expect(result).toBeLessThanOrEqual(20);
		});
	});

	describe('roll3d6', () => {
		it('returns an array of three values between 1 and 6', () => {
			const result = roll3d6();
			expect(result).toHaveLength(3);
			for (const die of result) {
				expect(die).toBeGreaterThanOrEqual(1);
				expect(die).toBeLessThanOrEqual(6);
			}
		});
	});

	describe('rollN', () => {
		it('returns the requested number of dice with correct sides', () => {
			const result = rollN(4, 6);
			expect(result).toHaveLength(4);
			for (const die of result) {
				expect(die).toBeGreaterThanOrEqual(1);
				expect(die).toBeLessThanOrEqual(6);
			}
		});
	});
});
