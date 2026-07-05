// TODO: Generic d66 table types.
// See docs/01-TECHNICAL-DESIGN.md §5.2

export interface D66TableEntry<T = unknown> {
	range: [number, number] | number;
	key: string;
	subRoll?: unknown[];
	meta?: T;
}
