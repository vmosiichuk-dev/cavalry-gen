/**
 * Dice rolling utilities for Cavalry.
 * All functions are pure — they return values, never mutate state.
 * See docs/01-TECHNICAL-DESIGN.md §5.1 for roll formulas.
 */

/** Roll a single d6. */
export function rollD6(): number {
	return Math.floor(Math.random() * 6) + 1;
}

/**
 * Roll a d66 — two d6s read as decimal digits.
 * e.g. 1,1 → 11; 6,6 → 66.
 * Range: 11–66. Values with a 0 digit (e.g. 10, 20) are impossible.
 */
export function rollD66(): number {
	const tens = rollD6();
	const ones = rollD6();
	return tens * 10 + ones;
}

/** Roll a single d20. */
export function rollD20(): number {
	return Math.floor(Math.random() * 20) + 1;
}

/** Roll three d6s independently. Returns raw rolls (no +1 bonus applied). */
export function roll3d6(): [number, number, number] {
	return [rollD6(), rollD6(), rollD6()];
}

/**
 * Roll N dice of M sides each.
 * @param n — number of dice
 * @param sides — faces per die
 */
export function rollN(n: number, sides: number): number[] {
	return Array.from({ length: n }, () => Math.floor(Math.random() * sides) + 1);
}
