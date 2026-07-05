// TODO: Inferred TypeScript types from Zod schemas.
// See docs/01-TECHNICAL-DESIGN.md §5.3

import type { z } from 'zod';
import type { SpectreBuildSchema, CharacteristicSchema } from './schema.js';

export type SpectreBuild = z.infer<typeof SpectreBuildSchema>;
export type Characteristic = z.infer<typeof CharacteristicSchema>;
