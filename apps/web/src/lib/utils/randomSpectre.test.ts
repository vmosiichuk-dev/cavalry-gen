import { describe, expect, it } from 'vitest';
import { isStrizhBorn } from './buildEntries.js';
import { generateRandomSpectreBuild } from './randomSpectre.js';

describe('generateRandomSpectreBuild', () => {
	it('generates a complete build that passes all step validations', () => {
		const build = generateRandomSpectreBuild();

		// Step 1: all stats rolled and total > 0
		expect(build.stats).toBeDefined();
		const stats = build.stats;
		if (!stats) throw new Error('stats missing');
		for (const stat of Object.values(stats)) {
			expect(stat.total).toBeGreaterThan(0);
			expect(stat.rolls).toHaveLength(3);
		}

		// Step 2: formation and path defined
		expect(build.formation).toBeDefined();
		expect(build.path).toBeDefined();
		expect(build.path?.source).toBe('roll');
		expect(build.path?.value).toBeGreaterThanOrEqual(1);
		expect(build.path?.value).toBeLessThanOrEqual(3);

		// Step 3: culture and profession defined
		expect(build.culture).toBeDefined();
		expect(build.culture?.source).toBe('roll');
		expect(build.culture?.value).toHaveLength(2);

		expect(build.profession).toBeDefined();
		expect(build.profession?.source).toBe('roll');
		expect(build.profession?.value).toBeGreaterThanOrEqual(1);
		expect(build.profession?.value).toBeLessThanOrEqual(6);

		// Genoline only if Strizh-born
		if (isStrizhBorn(build)) {
			expect(build.genoline).toBeDefined();
			expect(build.genoline?.source).toBe('roll');
			expect(build.genoline?.value).toBeGreaterThanOrEqual(1);
			expect(build.genoline?.value).toBeLessThanOrEqual(6);
		}

		// Step 4: equipment (1 armor + 2 weapons + 2 gear = 5 items)
		expect(build.equipment).toBeDefined();
		const equipment = build.equipment;
		if (!equipment) throw new Error('equipment missing');
		expect(equipment.length).toBe(5);

		const armorCount = equipment.filter((e) => e.table === 'armor').length;
		const weaponCount = equipment.filter((e) => e.table === 'weapons').length;
		const gearCount = equipment.filter((e) => e.table === 'gear').length;

		expect(armorCount).toBe(1);
		expect(weaponCount).toBe(2);
		expect(gearCount).toBe(2);

		for (const item of equipment) {
			expect(item.source).toBe('roll');
			expect(item.name).toBeDefined();
			expect(item.slots).toBeGreaterThanOrEqual(0);
		}

		// Step 5: gender, name, portrait, appearance, talisman
		expect(build.gender).toBeDefined();
		expect(build.spectreName).toBeDefined();
		expect(build.spectreName?.source).toBe('roll');
		expect(build.portrait).toBeDefined();
		expect(build.appearance).toBeDefined();
		expect(build.appearance?.source).toBe('roll');
		expect(build.talisman).toBeDefined();
		expect(build.talisman?.source).toBe('roll');
		expect(build.memories).toEqual([]);
	});

	it('produces different builds on successive calls', () => {
		const a = generateRandomSpectreBuild();
		const b = generateRandomSpectreBuild();

		// Very unlikely to be identical in every field
		const sameName = a.spectreName?.value === b.spectreName?.value;
		const sameFormation = a.formation === b.formation;
		const samePath = a.path?.value === b.path?.value;

		expect(sameName && sameFormation && samePath).toBe(false);
	});
});
