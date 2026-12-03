import { armor } from './armor';
import { baseline } from './baseline';
import { gear } from './gear';
import { weapons } from './weapons';

export * from './constants';
export * from './types';

export const EQUIPMENT_TABLES = { armor, weapons, gear, baseline } as const;
