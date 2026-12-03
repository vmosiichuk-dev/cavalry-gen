import type { z } from 'zod';
import type {
	EquipmentItemSchema,
	PlayStateSchema,
	SOURCE,
	SpectreBuildSchema,
	STATS,
	StatSchema,
} from './schema.js';

export type Stat = z.infer<typeof StatSchema>;
export type StatKey = (typeof STATS)[keyof typeof STATS]['key'];
export type EquipmentItem = z.infer<typeof EquipmentItemSchema>;
export type SpectreBuild = z.infer<typeof SpectreBuildSchema>;
export type PlayState = z.infer<typeof PlayStateSchema>;
export type Source = (typeof SOURCE)[keyof typeof SOURCE];
export type { FormationKey, Gender } from '../constants/spectre.js';

export type SpectreState = {
	build: SpectreBuild;
	stk: number | undefined;
	mob: number | undefined;
	alostasisMax: number | undefined;
	capacity: number;
	equipmentSlots: number;
	totalSlots: number;
	overcapacity: boolean;
	overload: number;
	mobPenalty: number;
};
