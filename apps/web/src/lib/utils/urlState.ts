import type { SpectreBuild, Stat } from '@cavalry-gen/shared-types';
import {
	EQUIPMENT_TABLES,
	formationTable,
	GENDERS,
	MAIN_EQUIPMENT_TYPES,
	SOURCE,
	STATS,
} from '@cavalry-gen/shared-types';
import { computeStatBonus } from './dice.js';

const D66_RE = /^[1-6][1-6]$/;
const STAT_ROLLS_RE = /^[1-6]{3}$/;
const PORTRAIT_RE = /^\/images\/spectre-(male|female|androgyne)-(\d+)\.jpg$/;

const STAT_KEYS = Object.values(STATS).map((stat) => stat.key);
const URL_SOURCES = [SOURCE.ROLL, SOURCE.PICK] as const;
const URL_GENDERS = Object.values(GENDERS);
const PORTRAIT_FOLDERS = ['male', 'female', 'androgyne'] as const;
const URL_EQUIPMENT_SOURCES = ['roll', 'physical', 'chosen'] as const;
const URL_TABLES = Object.values(MAIN_EQUIPMENT_TYPES);

type TableEntryLike = { value: number; name: string; slots: number };
type EquipmentTable = (typeof URL_TABLES)[number];

const encodeStat = (rolls: number[]): string | null =>
	rolls.length === 3 && rolls.every((roll) => roll >= 1 && roll <= 6) ? rolls.join('') : null;

const decodeStat = (raw: string): Stat | null => {
	if (!STAT_ROLLS_RE.test(raw)) return null;
	const rolls = [...raw].map(Number) as [number, number, number];
	const total = computeStatBonus(rolls);
	return { rolls, total };
};

const encodeRoll = (value: number | [number, number]): string =>
	Array.isArray(value) ? `${value[0]}${value[1]}` : String(value);

const encodeRollable = (field: {
	source: 'roll' | 'pick';
	value: number | [number, number];
}): string | null => {
	const mode = URL_SOURCES.indexOf(field.source);
	if (mode < 0) return null;
	return `${mode}.${encodeRoll(field.value)}`;
};

const encodeCulture = (culture: SpectreBuild['culture']): string | null =>
	culture ? encodeRollable(culture) : null;

const decodeCulture = (raw: string | null): SpectreBuild['culture'] => {
	if (raw === null) return undefined;
	const [modeRaw, valueRaw] = raw.split('.');

	if (Number(modeRaw) === 0) {
		if (valueRaw && D66_RE.test(valueRaw)) {
			return {
				source: SOURCE.ROLL,
				value: [Number(valueRaw[0]), Number(valueRaw[1])] as [number, number],
			};
		}
		return undefined;
	}

	if (Number(modeRaw) === 1) {
		const index = Number(valueRaw);
		if (Number.isInteger(index) && index >= 0 && index <= 8) {
			return { source: SOURCE.PICK, value: index };
		}
	}

	return undefined;
};

const encodeProfession = (profession: SpectreBuild['profession']): string | null =>
	profession ? encodeRollable(profession) : null;

const decodeProfession = (raw: string | null): SpectreBuild['profession'] => {
	if (raw === null) return undefined;
	const [modeRaw, valueRaw] = raw.split('.');

	if (Number(modeRaw) === 0) {
		if (valueRaw && /^[1-6]$/.test(valueRaw)) {
			return { source: SOURCE.ROLL, value: Number(valueRaw) };
		}
		return undefined;
	}

	if (Number(modeRaw) === 1) {
		const index = Number(valueRaw);
		if (Number.isInteger(index) && index >= 0 && index <= 3) {
			return { source: SOURCE.PICK, value: index };
		}
	}

	return undefined;
};

const encodeGenoline = (genoline: SpectreBuild['genoline']): string | null =>
	genoline ? encodeRollable(genoline) : null;

const decodeGenoline = (raw: string | null): SpectreBuild['genoline'] => {
	if (raw === null) return undefined;
	const [modeRaw, valueRaw] = raw.split('.');

	if (Number(modeRaw) === 0) {
		if (valueRaw && /^[1-6]$/.test(valueRaw)) {
			return { source: SOURCE.ROLL, value: Number(valueRaw) };
		}
		return undefined;
	}

	if (Number(modeRaw) === 1) {
		const index = Number(valueRaw);
		if (Number.isInteger(index) && index >= 0 && index <= 2) {
			return { source: SOURCE.PICK, value: index };
		}
	}

	return undefined;
};

const encodePath = (path: SpectreBuild['path']): string | null => {
	if (!path) return null;
	if (path.source === SOURCE.ROLL) {
		return path.value >= 1 && path.value <= 3 ? encodeRollable(path) : null;
	}
	return path.value >= 0 && path.value <= 2 ? encodeRollable(path) : null;
};

const decodePath = (raw: string | null): SpectreBuild['path'] => {
	if (raw === null) return undefined;
	const [modeRaw, valueRaw] = raw.split('.');

	if (Number(modeRaw) === 0) {
		if (valueRaw && /^[1-3]$/.test(valueRaw)) {
			return { source: SOURCE.ROLL, value: Number(valueRaw) };
		}
		return undefined;
	}

	if (Number(modeRaw) === 1) {
		const index = Number(valueRaw);
		if (Number.isInteger(index) && index >= 0 && index <= 2) {
			return { source: SOURCE.PICK, value: index };
		}
	}

	return undefined;
};

const decodeRollableDetails = (
	raw: string | null,
	rollRegex: RegExp,
	pickMax: number
): { source: 'roll' | 'pick'; value: number } | undefined => {
	if (raw === null) return undefined;
	const [modeRaw, valueRaw] = raw.split('.');

	if (Number(modeRaw) === 0) {
		if (valueRaw && rollRegex.test(valueRaw)) {
			return { source: SOURCE.ROLL, value: Number(valueRaw) };
		}
		return undefined;
	}

	if (Number(modeRaw) === 1) {
		const index = Number(valueRaw);
		if (Number.isInteger(index) && index >= 0 && index <= pickMax) {
			return { source: SOURCE.PICK, value: index };
		}
	}

	return undefined;
};

const encodeRollableInRange = (
	field: { source: 'roll' | 'pick'; value: number },
	rollRange: { min: number; max: number },
	pickMax: number
): string | null => {
	if (field.source === SOURCE.ROLL) {
		if (field.value < rollRange.min || field.value > rollRange.max) return null;
	} else {
		if (field.value < 0 || field.value > pickMax) return null;
	}
	return encodeRollable(field);
};

const encodeEquipment = (items: NonNullable<SpectreBuild['equipment']>): string | null => {
	const parts: string[] = [];

	for (const item of items) {
		const tableIndex = URL_TABLES.indexOf(item.table as EquipmentTable);
		if (tableIndex < 0) continue;

		const sourceIndex = URL_EQUIPMENT_SOURCES.indexOf(item.source);
		if (sourceIndex < 0) continue;

		if (item.source === 'chosen') {
			const entries = EQUIPMENT_TABLES[item.table as EquipmentTable] as readonly TableEntryLike[];
			const entryIndex = entries.findIndex((entry) => entry.name === item.name);
			if (entryIndex < 0) continue;
			parts.push(`${sourceIndex}.${tableIndex}.${entryIndex}`);
		} else {
			if (item.roll === undefined) continue;
			parts.push(`${sourceIndex}.${tableIndex}.${item.roll}`);
		}
	}

	return parts.length > 0 ? parts.join('-') : null;
};

const decodeEquipment = (raw: string | null): SpectreBuild['equipment'] => {
	if (raw === null) return undefined;

	const items: NonNullable<SpectreBuild['equipment']> = [];

	for (const part of raw.split('-')) {
		const [sourceRaw, tableRaw, valueRaw] = part.split('.');
		const sourceIndex = Number(sourceRaw);
		const tableIndex = Number(tableRaw);

		const table = URL_TABLES[tableIndex];
		const source = URL_EQUIPMENT_SOURCES[sourceIndex];
		if (!table || !source) continue;

		const entries = EQUIPMENT_TABLES[table] as readonly TableEntryLike[];

		if (source === 'chosen') {
			const entry = entries[Number(valueRaw)];
			if (!entry) continue;
			items.push({ source, table, name: entry.name, slots: entry.slots });
		} else {
			const roll = Number(valueRaw);
			const entry = entries.find((candidate) => candidate.value === roll);
			if (!entry) continue;
			items.push({ source, table, roll, name: entry.name, slots: entry.slots });
		}
	}

	return items.length > 0 ? items : undefined;
};

const encodeFormation = (formation: SpectreBuild['formation']): string | null => {
	if (!formation) return null;
	const index = formationTable.findIndex((entry) => entry.key === formation);
	return index < 0 ? null : String(index);
};

const decodeFormation = (raw: string | null): SpectreBuild['formation'] => {
	if (raw === null) return undefined;
	const entry = formationTable[Number(raw)];
	return entry?.key ?? undefined;
};

const encodeGender = (gender: SpectreBuild['gender']): string | null => {
	if (!gender) return null;
	const index = URL_GENDERS.indexOf(gender);
	return index < 0 ? null : String(index);
};

const decodeGender = (raw: string | null): SpectreBuild['gender'] => {
	if (raw === null) return undefined;
	return URL_GENDERS[Number(raw)] ?? undefined;
};

const encodePortrait = (portrait: SpectreBuild['portrait']): string | null => {
	if (!portrait) return null;
	// Exclude data-URL uploads from shareable URLs; they persist via localStorage only
	if (portrait.startsWith('data:')) return null;
	const match = portrait.match(PORTRAIT_RE);
	if (!match) return null;

	const folderIndex = PORTRAIT_FOLDERS.indexOf(match[1] as (typeof PORTRAIT_FOLDERS)[number]);
	const index = Number(match[2]);
	if (folderIndex < 0 || !Number.isInteger(index) || index < 0) return null;

	return `${folderIndex}.${index}`;
};

const decodePortrait = (raw: string | null): SpectreBuild['portrait'] => {
	if (raw === null) return undefined;
	const [folderRaw, indexRaw] = raw.split('.');

	const folder = PORTRAIT_FOLDERS[Number(folderRaw)];
	const index = Number(indexRaw);
	if (!folder || !Number.isInteger(index) || index < 0) return undefined;

	return `/images/spectre-${folder}-${index}.jpg`;
};

const RANGED_FIELDS = {
	step: { min: 1, max: 7 },
} as const;

const inRange = (value: number, range: { min: number; max: number }): boolean =>
	Number.isInteger(value) && value >= range.min && value <= range.max;

export const encodeBuild = (build: SpectreBuild): URLSearchParams => {
	const params = new URLSearchParams();

	if (build.step !== undefined && inRange(build.step, RANGED_FIELDS.step)) {
		params.set('step', String(build.step));
	}

	if (build.stats) {
		for (const key of STAT_KEYS) {
			const stat = build.stats[key];
			if (!stat) continue;
			const encoded = encodeStat(stat.rolls);
			if (encoded) params.set(key, encoded);
		}
	}

	const formation = encodeFormation(build.formation);
	if (formation) params.set('formation', formation);

	if (build.path !== undefined) {
		const path = encodePath(build.path);
		if (path) params.set('path', path);
	}

	const culture = encodeCulture(build.culture);
	if (culture) params.set('culture', culture);

	const profession = encodeProfession(build.profession);
	if (profession) params.set('profession', profession);

	const genoline = encodeGenoline(build.genoline);
	if (genoline) params.set('genoline', genoline);

	if (build.equipment && build.equipment.length > 0) {
		const equipment = encodeEquipment(build.equipment);
		if (equipment) params.set('equipment', equipment);
	}

	if (build.spectreName) {
		const name = build.spectreName;
		const encoded =
			name.source === SOURCE.ROLL
				? D66_RE.test(String(name.value))
					? encodeRollable(name)
					: null
				: name.value >= 0 && name.value <= 35
					? encodeRollable(name)
					: null;
		if (encoded) params.set('spectreName', encoded);
	}

	if (build.appearance) {
		const encoded = encodeRollableInRange(build.appearance, { min: 1, max: 20 }, 19);
		if (encoded) params.set('appearance', encoded);
	}

	if (build.talisman) {
		const encoded = encodeRollableInRange(build.talisman, { min: 1, max: 20 }, 19);
		if (encoded) params.set('talisman', encoded);
	}

	const gender = encodeGender(build.gender);
	if (gender) params.set('gender', gender);

	const portrait = encodePortrait(build.portrait);
	if (portrait) params.set('portrait', portrait);

	if (build.nameOverride !== undefined) params.set('nameOverride', build.nameOverride);
	if (build.playerName !== undefined) params.set('playerName', build.playerName);

	if (build.squireName) {
		const name = build.squireName;
		const encoded =
			name.source === SOURCE.ROLL
				? D66_RE.test(String(name.value))
					? encodeRollable(name)
					: null
				: name.value >= 0 && name.value <= 35
					? encodeRollable(name)
					: null;
		if (encoded) params.set('squireName', encoded);
	}
	if (build.squireNameOverride !== undefined) {
		params.set('squireNameOverride', build.squireNameOverride);
	}
	const squireGender = encodeGender(build.squireGender);
	if (squireGender) params.set('squireGender', squireGender);

	return params;
};

export const decodeBuild = (params: URLSearchParams): Partial<SpectreBuild> => {
	const result: Partial<SpectreBuild> = {};

	const stepRaw = params.get('step');
	if (stepRaw !== null && inRange(Number(stepRaw), RANGED_FIELDS.step)) {
		result.step = Number(stepRaw);
	}

	for (const key of STAT_KEYS) {
		const raw = params.get(key);
		if (raw !== null) {
			const stat = decodeStat(raw);
			if (stat) {
				result.stats = { ...result.stats, [key]: stat };
			}
		}
	}

	const formation = decodeFormation(params.get('formation'));
	if (formation) result.formation = formation;

	const path = decodePath(params.get('path'));
	if (path) result.path = path;

	const culture = decodeCulture(params.get('culture'));
	if (culture) result.culture = culture;

	const profession = decodeProfession(params.get('profession'));
	if (profession) result.profession = profession;

	const genoline = decodeGenoline(params.get('genoline'));
	if (genoline) result.genoline = genoline;

	const equipment = decodeEquipment(params.get('equipment'));
	if (equipment) result.equipment = equipment;

	const spectreName = decodeRollableDetails(params.get('spectreName'), D66_RE, 35);
	if (spectreName) result.spectreName = spectreName;

	const appearance = decodeRollableDetails(params.get('appearance'), /^([1-9]|1[0-9]|20)$/, 19);
	if (appearance) result.appearance = appearance;

	const talisman = decodeRollableDetails(params.get('talisman'), /^([1-9]|1[0-9]|20)$/, 19);
	if (talisman) result.talisman = talisman;

	const gender = decodeGender(params.get('gender'));
	if (gender) result.gender = gender;

	const portrait = decodePortrait(params.get('portrait'));
	if (portrait) result.portrait = portrait;

	for (const key of ['nameOverride', 'playerName', 'squireNameOverride'] as const) {
		const raw = params.get(key);
		if (raw !== null) result[key] = raw;
	}

	const squireName = decodeRollableDetails(params.get('squireName'), D66_RE, 35);
	if (squireName) result.squireName = squireName;

	const squireGender = decodeGender(params.get('squireGender'));
	if (squireGender) result.squireGender = squireGender;

	return result;
};
