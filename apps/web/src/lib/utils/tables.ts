import type { CultureEntry, EquipmentItem } from '@cavalry-gen/shared-types';

type LookupDiceRollFn<T> = (table: T[], roll: number) => T | null | undefined;

/**
 * Table lookup utilities for Cavalry dice tables.
 */

/** Generic table entry lookup by item name or roll value. */
export function getTableEntry<T extends { name: string }>(
	item: EquipmentItem,
	table: T[],
	lookupDiceRoll?: LookupDiceRollFn<T>
): T | null {
	if (item.name) {
		return table.find((entry) => entry.name === item.name) ?? null;
	}

	if (item.roll != null && lookupDiceRoll) {
		return lookupDiceRoll(table, item.roll) ?? null;
	}

	return null;
}

/** Find a 2d6 sum-based culture entry. Returns null if out of range. */
export function lookup2d6(table: readonly CultureEntry[], sum: number): CultureEntry | null {
	for (const entry of table) {
		if (Array.isArray(entry.sum)) {
			const [min, max] = entry.sum;
			if (sum >= min && sum <= max) return entry;
		} else if (entry.sum === sum) {
			return entry;
		}
	}

	return null;
}

/** Find a d20 table entry by roll value. */
export function lookupD20<T extends { value: number }>(
	table: readonly T[],
	roll: number
): T | null {
	return table.find((e) => e.value === roll) ?? null;
}

/** Find a d6 table entry by roll value. */
export function lookupD6<T extends { value: number }>(table: readonly T[], roll: number): T | null {
	return table.find((e) => e.value === roll) ?? null;
}

/** Multi-purpose dice roll lookup */
export function lookupDiceRoll<T extends { value: number }>(table: T[], roll: number): T | null {
	return table.find((e) => e.value === roll) ?? null;
}
