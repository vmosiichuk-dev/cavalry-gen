import { describe, expect, it } from 'vitest';
import { lookupD6, lookupD20, lookupDiceRoll } from './tables.js';

describe('table lookup utilities', () => {
	describe('lookupDiceRoll', () => {
		it('finds entry by exact value match', () => {
			const table = [{ value: 61, key: 'culture.61' }];
			const result = lookupDiceRoll(table, 61);
			expect(result).not.toBeNull();
			expect(result?.key).toBe('culture.61');
		});

		it('returns null when no match', () => {
			const table = [{ value: 11 as number, key: 'culture.11' }];
			const result = lookupDiceRoll(table, 99);
			expect(result).toBeNull();
		});
	});

	describe('lookupD20', () => {
		it('finds entry by value', () => {
			const table = [{ value: 7, key: 'appearance.7' }];
			const result = lookupD20(table, 7);
			expect(result?.key).toBe('appearance.7');
		});

		it('returns null when no match', () => {
			const table = [{ value: 7, key: 'appearance.7' }];
			const result = lookupD20(table, 99);
			expect(result).toBeNull();
		});
	});

	describe('lookupD6', () => {
		it('finds entry by value', () => {
			const table = [{ value: 3, key: 'latch.3' }];
			const result = lookupD6(table, 3);
			expect(result?.key).toBe('latch.3');
		});

		it('returns null when no match', () => {
			const table = [{ value: 3, key: 'latch.3' }];
			const result = lookupD6(table, 99);
			expect(result).toBeNull();
		});
	});
});
