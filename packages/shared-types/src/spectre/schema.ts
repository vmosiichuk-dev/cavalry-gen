import { z } from 'zod';
import { FORMATION_TYPES, GENDERS } from '../constants/spectre.js';
import { EQUIPMENT_TYPES } from '../i18n/uk/tables/equipment/index.js';

export const SOURCE = {
	ROLL: 'roll',
	PICK: 'pick',
} as const;

export const STATS = {
	SOM: {
		key: 'som',
		label: 'Соматика (СОМ)',
	},
	MOT: {
		key: 'mot',
		label: 'Моторика (МОТ)',
	},
	KOH: {
		key: 'koh',
		label: 'Когніція (КОГ)',
	},
	TSIL: {
		key: 'tsil',
		label: 'Цілісність (ЦІЛ)',
	},
} as const;

export const StatSchema = z.strictObject({
	rolls: z.array(z.number().min(1).max(6)).length(3),
	total: z.number().min(0).max(6),
});

export const EquipmentItemSchema = z.strictObject({
	source: z.enum(['roll', 'physical', 'chosen']),
	table: z.enum(Object.values(EQUIPMENT_TYPES)),
	roll: z.number().optional(),
	name: z.string().optional(),
	slots: z.number().min(0).max(6),
});

export const PlayStateSchema = z.strictObject({
	stkCurrent: z.number().optional(),
	alostasisCurrent: z.number().min(0).max(30).default(0),
	alostasisPhrases: z.array(z.string().max(200)).max(30).default([]),
	notes: z
		.union([
			z.string(),
			z
				.array(
					z.strictObject({
						id: z.string(),
						text: z.string().max(1000),
						createdAt: z.string(),
					})
				)
				.max(100),
		])
		.default([]),
	equipmentCarried: z.array(z.string()).default([]),
	backlashCurrent: z.number().min(0).max(12).default(0),
	resonanceCount: z.number().min(0).max(4).default(0),
	dissonanceCount: z.number().min(0).max(4).default(0),
	mobAdjustment: z.number().int().min(-5).max(5).default(0),
	statAdjustments: z
		.strictObject({
			som: z.number().int().default(0),
			mot: z.number().int().default(0),
			koh: z.number().int().default(0),
			tsil: z.number().int().default(0),
		})
		.default({ som: 0, mot: 0, koh: 0, tsil: 0 }),
	lostMemoryIndices: z.array(z.number().min(0).max(4)).default([]),
});

export const SpectreBuildSchema = z.object({
	step: z.number().min(1).max(7).optional(),

	stats: z
		.object({
			[STATS.SOM.key]: StatSchema.optional(),
			[STATS.MOT.key]: StatSchema.optional(),
			[STATS.KOH.key]: StatSchema.optional(),
			[STATS.TSIL.key]: StatSchema.optional(),
		})
		.optional(),

	formation: z.enum(Object.values(FORMATION_TYPES)).optional(),
	path: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.number().min(1).max(3),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(2),
			}),
		])
		.optional(),

	culture: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.tuple([z.number().min(1).max(6), z.number().min(1).max(6)]),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(8),
			}),
		])
		.optional(),

	profession: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.number().min(1).max(6),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(3),
			}),
		])
		.optional(),

	genoline: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.number().min(1).max(6),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(2),
			}),
		])
		.optional(),

	equipment: z.array(EquipmentItemSchema).max(6).optional(),

	spectreName: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.number().min(11).max(66),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(35),
			}),
		])
		.optional(),
	nameOverride: z.string().max(100).optional(),

	squireName: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.number().min(11).max(66),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(35),
			}),
		])
		.optional(),
	squireNameOverride: z.string().max(100).optional(),
	squireGender: z.enum(Object.values(GENDERS)).optional(),
	playerName: z.string().max(100).optional(),

	gender: z.enum(Object.values(GENDERS)).optional(),
	portrait: z.string().optional(),
	customPortrait: z.string().optional(),
	customPortraitStorageId: z.string().optional(),
	appearance: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.number().min(1).max(20),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(19),
			}),
		])
		.optional(),
	talisman: z
		.discriminatedUnion('source', [
			z.object({
				source: z.literal('roll'),
				value: z.number().min(1).max(20),
			}),
			z.object({
				source: z.literal('pick'),
				value: z.number().min(0).max(19),
			}),
		])
		.optional(),
	memories: z.array(z.string().max(500)).max(5).optional(),

	playState: PlayStateSchema.optional(),
	savedSpectreId: z.string().optional(),
	previewId: z.string().optional(),
	maxVisitedStep: z.number().min(1).max(7).optional(),
});

export const SavedSpectreSchema = z.strictObject({
	id: z.string(),
	createdAt: z.string(),
	updatedAt: z.string(),
	name: z.string().max(100),
	build: SpectreBuildSchema,
});

export type SavedSpectre = z.infer<typeof SavedSpectreSchema>;

/** Migrate old equipmentUsed field to equipmentCarried; old boolean resonance/dissonance to counts */
export function migratePlayState(state: unknown): z.infer<typeof PlayStateSchema> {
	const parsed = PlayStateSchema.safeParse(state);
	if (!parsed.success) {
		// Attempt to parse with old field names for backward compat
		const loose = z
			.object({
				stkCurrent: z.number().optional(),
				alostasisCurrent: z.number().default(0),
				alostasisPhrases: z.array(z.string().max(200)).default([]),
				notes: z
					.union([
						z.string(),
						z.array(
							z.object({
								id: z.string(),
								text: z.string(),
								createdAt: z.string(),
							})
						),
					])
					.default([]),
				equipmentUsed: z.array(z.string()).default([]),
				backlashCurrent: z.number().min(0).default(0),
				resonanceCount: z.number().min(0).default(0),
				dissonanceCount: z.number().min(0).default(0),
				resonance: z.union([z.boolean(), z.number()]).default(false),
				dissonance: z.union([z.boolean(), z.number()]).default(false),
			})
			.safeParse(state);

		if (loose.success) {
			const data = loose.data;

			return {
				stkCurrent: data.stkCurrent,
				alostasisCurrent: data.alostasisCurrent,
				alostasisPhrases: data.alostasisPhrases,
				notes: data.notes,
				equipmentCarried: data.equipmentUsed,
				backlashCurrent: data.backlashCurrent,
				resonanceCount:
					typeof data.resonance === 'number' ? data.resonance : data.resonance ? 1 : 0,
				dissonanceCount:
					typeof data.dissonance === 'number' ? data.dissonance : data.dissonance ? 1 : 0,
				statAdjustments: { som: 0, mot: 0, koh: 0, tsil: 0 },
				mobAdjustment: 0,
				lostMemoryIndices: [],
			};
		}

		return PlayStateSchema.parse({});
	}

	return parsed.data;
}
