const D6_SIDES = 6;
const D3_SIDES = 3;
const D20_SIDES = 20;

export const rollD6 = (): number => Math.floor(Math.random() * D6_SIDES) + 1;

export const rollD3 = (): number => Math.floor(Math.random() * D3_SIDES) + 1;

export const roll2d6 = (): [number, number] => [rollD6(), rollD6()];

export const rollD20 = (): number => Math.floor(Math.random() * D20_SIDES) + 1;

export const roll3d6 = (): [number, number, number] => [rollD6(), rollD6(), rollD6()];

export const rollN = (n: number, sides: number): number[] =>
	Array.from({ length: n }, () => Math.floor(Math.random() * sides) + 1);

/** d66 — two d6s read as decimal digits. Range 11–66, no 0 digits. */
export const rollD66 = (): number => rollD6() * 10 + rollD6();

/** Bonus for a single die: 4–5 → +1, 6 → +2. */
export const dieBonus = (roll: number): number => (roll === 6 ? 2 : roll >= 4 ? 1 : 0);

export const computeStatBonus = (rolls: number[]): number =>
	rolls.reduce((sum, roll) => sum + dieBonus(roll), 0);
