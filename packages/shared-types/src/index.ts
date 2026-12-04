// Internal files MUST NOT import from this barrel. Import siblings directly.

export * from './constants/game.js';
export * from './constants/spectre.js';
export type { Translation } from './i18n/i18n-types.js';
export { uk } from './i18n/uk/index.js';
export type { AppearanceEntry } from './i18n/uk/tables/appearance.js';
export { appearance as appearanceTable } from './i18n/uk/tables/appearance.js';
export type { CultureEntry, GenolineEntry, Profession } from './i18n/uk/tables/culture.js';
export { culture as cultureTable, genolineTable } from './i18n/uk/tables/culture.js';
export * from './i18n/uk/tables/equipment/index.js';
export type { FormationType, Path } from './i18n/uk/tables/formation.js';
export { formation as formationTable } from './i18n/uk/tables/formation.js';
export type { NameEntry } from './i18n/uk/tables/names.js';
export { names as namesTable } from './i18n/uk/tables/names.js';
export type { TalismanEntry } from './i18n/uk/tables/talisman.js';
export { talisman as talismanTable } from './i18n/uk/tables/talisman.js';
export * from './spectre/schema.js';
export * from './spectre/types.js';
