import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { EQUIPMENT_TABLES, FORMATION_TYPES, GENDERS, STATS } from '@cavalry-gen/shared-types';
import { getVisiblePortraits } from '$lib/constants/spectre.js';
import { isStrizhBorn } from '$lib/utils/buildEntries.js';
import {
	computeStatBonus,
	roll2d6,
	roll3d6,
	rollD3,
	rollD6,
	rollD20,
	rollD66,
} from '$lib/utils/dice.js';
import { lookupDiceRoll } from '$lib/utils/tables.js';

function randomElement<T>(arr: readonly T[]): T {
	return arr[Math.floor(Math.random() * arr.length)];
}

export function generateRandomSpectreBuild(): SpectreBuild {
	// Step 1: Stats — re-roll any 0-total stat so the build passes validation
	const stats = {
		[STATS.SOM.key]: { rolls: roll3d6(), total: 0 },
		[STATS.MOT.key]: { rolls: roll3d6(), total: 0 },
		[STATS.KOH.key]: { rolls: roll3d6(), total: 0 },
		[STATS.TSIL.key]: { rolls: roll3d6(), total: 0 },
	};
	for (const key of Object.keys(stats) as Array<keyof typeof stats>) {
		let rolls = stats[key].rolls;
		let total = computeStatBonus(rolls);
		while (total === 0) {
			rolls = roll3d6();
			total = computeStatBonus(rolls);
		}
		stats[key].rolls = rolls;
		stats[key].total = total;
	}

	// Step 2: Formation + Path
	const formation = randomElement(Object.values(FORMATION_TYPES));
	const path = { source: 'roll' as const, value: rollD3() };

	// Step 3: Culture + Profession (+ Genoline if Strizh)
	const cultureRolls = roll2d6();
	const culture = { source: 'roll' as const, value: cultureRolls };

	const professionRoll = rollD6();
	const profession = { source: 'roll' as const, value: professionRoll };

	let genoline: SpectreBuild['genoline'];
	if (isStrizhBorn({ culture } as SpectreBuild)) {
		const genolineRoll = rollD6();
		genoline = { source: 'roll' as const, value: genolineRoll };
	}

	// Step 4: Equipment (1 armor, 2 weapons, 2 gear)
	const equipment: NonNullable<SpectreBuild['equipment']> = [];

	const armorRoll = rollD6();
	const armorEntry = lookupDiceRoll(EQUIPMENT_TABLES.armor, armorRoll);
	equipment.push({
		source: 'roll',
		table: 'armor',
		roll: armorRoll,
		name: armorEntry?.name,
		slots: armorEntry?.slots ?? 1,
	});

	for (let i = 0; i < 2; i++) {
		const weaponRoll = rollD6();
		const weaponEntry = lookupDiceRoll(EQUIPMENT_TABLES.weapons, weaponRoll);
		equipment.push({
			source: 'roll',
			table: 'weapons',
			roll: weaponRoll,
			name: weaponEntry?.name,
			slots: weaponEntry?.slots ?? 1,
		});
	}

	for (let i = 0; i < 2; i++) {
		const gearRoll = rollD66();
		const gearEntry = lookupDiceRoll(EQUIPMENT_TABLES.gear, gearRoll);
		equipment.push({
			source: 'roll',
			table: 'gear',
			roll: gearRoll,
			name: gearEntry?.name,
			slots: gearEntry?.slots ?? 1,
		});
	}

	// Step 5: Details
	const gender = randomElement(Object.values(GENDERS));
	const spectreName = { source: 'roll' as const, value: rollD66() };

	const portraits = getVisiblePortraits(gender);
	const portrait = portraits.length > 0 ? randomElement(portraits) : undefined;

	const appearance = { source: 'roll' as const, value: rollD20() };
	const talisman = { source: 'roll' as const, value: rollD20() };

	return {
		stats,
		formation,
		path,
		culture,
		profession,
		genoline,
		equipment,
		gender,
		spectreName,
		portrait,
		appearance,
		talisman,
		memories: [],
	};
}
