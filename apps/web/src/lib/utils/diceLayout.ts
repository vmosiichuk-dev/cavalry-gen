/**
 * Row packing for the animated dice overlay.
 *
 * The tray is a centered column of rows. Each row has a fixed slot budget so
 * dice never overflow a 375px-wide viewport. Slot costs are integers (x2 vs
 * the conceptual 1 / 1.5 / 2) so a d20's half-slot stays exact:
 *
 *   d6 / d3  → 2 slots (3 per row)
 *   d20      → 3 slots (2 per row)
 *   d66 pair → 4 slots (1 pair per row)
 */

export type DieUnit<T> = {
	/** Cubes belonging to this logical die. Must stay in one row (atomic). */
	cubes: T[];
	/** Slot cost of the whole unit. */
	cost: number;
};

export const SLOT_COST = {
	cube: 2,
	d20: 3,
	d66Pair: 4,
} as const;

/** 3 conceptual slots, doubled to keep the d20's 1.5 slots integral. */
export const ROW_CAPACITY = 6;

/**
 * Greedily pack logical dice into rows. A unit is never split, so a d66
 * pair always stays together and in reading order (tens, ones). Flat cube
 * order is preserved across rows.
 */
export const packIntoRows = <T>(units: DieUnit<T>[], capacity = ROW_CAPACITY): T[][] => {
	const rows: T[][] = [];
	let row: T[] = [];
	let used = 0;

	for (const unit of units) {
		if (row.length > 0 && used + unit.cost > capacity) {
			rows.push(row);
			row = [];
			used = 0;
		}
		row.push(...unit.cubes);
		used += unit.cost;
	}

	if (row.length > 0) rows.push(row);
	return rows;
};

export type TimedDie = { delay: number };

/**
 * Stagger a multi-row batch so a row only starts once the previous row has
 * fully finished animating. Every die in a row shares one delay, so a d66
 * pair still lands together. Single-row batches are returned untouched —
 * their existing per-die stagger (or simultaneous start) is preserved.
 */
export const applyRowStagger = <T extends TimedDie>(
	rows: T[][],
	baseDelay: number,
	rowStagger: number
): T[][] => {
	if (rows.length <= 1) return rows;
	return rows.map((row, rowIndex) =>
		row.map((die) => ({ ...die, delay: baseDelay + rowIndex * rowStagger }))
	);
};
