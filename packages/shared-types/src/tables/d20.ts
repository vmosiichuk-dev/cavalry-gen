// TODO: Generic d20 table types.
// See docs/01-TECHNICAL-DESIGN.md §5.2

export interface D20TableEntry<T = unknown> {
	value: number;
	key: string;
	meta?: T;
}
