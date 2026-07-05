// TODO: Zod schemas for Spectre build state.
// See docs/01-TECHNICAL-DESIGN.md §5.3

import { z } from 'zod';

export const CharacteristicSchema = z.object({
	rolls: z.tuple([z.number(), z.number(), z.number()]),
	bonus: z.number(),
	total: z.number(),
});

export const SpectreBuildSchema = z.object({
	step: z.number().optional(),
	com: CharacteristicSchema.optional(),
	mot: CharacteristicSchema.optional(),
	cog: CharacteristicSchema.optional(),
	emp: CharacteristicSchema.optional(),
	cultureRoll: z.number().optional(),
	cultureSubRoll: z.number().optional(),
	craftRoll: z.number().optional(),
	craftSubRoll: z.number().optional(),
	formationRoll: z.number().optional(),
	latchRoll: z.number().optional(),
	weaponRoll: z.number().optional(),
	gearRoll1: z.number().optional(),
	gearRoll2: z.number().optional(),
	psRoll: z.tuple([z.number(), z.number()]).optional(),
	gender: z.enum(['male', 'female', 'other']).optional(),
	nameRoll: z.number().optional(),
	nameOverride: z.string().optional(),
	appearanceRoll: z.number().optional(),
	talismanRoll: z.number().optional(),
});
