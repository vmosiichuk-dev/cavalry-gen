import type { D66TableEntry, D20TableEntry, D6TableEntry } from '@cavalry-gen/shared-types';

/**
 * Table lookup utilities for Cavalry dice tables.
 * See docs/01-TECHNICAL-DESIGN.md §5.2 for data structures.
 */

/** Find a d66 table entry by roll value. Returns null if out of range. */
export function lookupD66<T>(
	table: readonly D66TableEntry<T>[],
	roll: number
): D66TableEntry<T> | null {
	for (const entry of table) {
		if (Array.isArray(entry.range)) {
			const [min, max] = entry.range;
			if (roll >= min && roll <= max) return entry;
		} else if (entry.range === roll) {
			return entry;
		}
	}
	return null;
}

/** Find a d20 table entry by roll value. */
export function lookupD20<T>(
	table: readonly D20TableEntry<T>[],
	roll: number
): D20TableEntry<T> | null {
	return table.find((e) => e.value === roll) ?? null;
}

/** Find a d6 table entry by roll value. */
export function lookupD6<T>(
	table: readonly D6TableEntry<T>[],
	roll: number
): D6TableEntry<T> | null {
	return table.find((e) => e.value === roll) ?? null;
}
