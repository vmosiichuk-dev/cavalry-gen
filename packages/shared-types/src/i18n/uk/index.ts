import { common } from './common.js';
import { pdf } from './pdf.js';
import { play } from './play.js';
import { resources } from './resources.js';
import { spectre } from './spectre.js';
import { appearance } from './tables/appearance.js';
import { culture } from './tables/culture.js';
import { armor } from './tables/equipment/armor';
import { gear } from './tables/equipment/gear';
import { weapons } from './tables/equipment/weapons';
import { formation } from './tables/formation.js';
import { names } from './tables/names.js';
import { talisman } from './tables/talisman.js';

export const uk = {
	common,
	spectre,
	play,
	pdf,
	resources,
	tables: {
		culture,
		formation,
		armor,
		weapons,
		gear,
		names,
		appearance,
		talisman,
	},
};

export default uk;
