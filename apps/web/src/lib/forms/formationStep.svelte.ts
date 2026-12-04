import type {
	ChartColumn,
	ChartTick,
	FormationKey,
	FormationType,
	Path,
} from '@cavalry-gen/shared-types';
import { FORMATION_TYPES, formationTable } from '@cavalry-gen/shared-types';
import {
	FORMATION_CHART_DATA,
	FORMATION_CHART_EDGES,
	FORMATION_TICK_MAP,
	FORMATION_Y_TICKS,
	FORMATIONS,
} from '$lib/constants/spectre.js';
import { spectre } from '$lib/stores/spectreStore.svelte.js';
import { getFormationEntry, getPathEntry } from '$lib/utils/buildEntries.js';
import { RollableField } from './rollableField.svelte.js';

const PATH_RANGE = { min: 1, max: 3 } as const;

export class FormationStepForm {
	path = new RollableField<number>({
		getStore: () => spectre.build.path,
		setStore: (value) => {
			spectre.build.path = value;
		},
		roll: () => spectre.roll.d3('path'),
		isValidRoll: (value) => value >= PATH_RANGE.min && value <= PATH_RANGE.max,
		pickCount: () => PATH_RANGE.max,
	});

	selectedFormation = $derived<FormationType | null>(getFormationEntry(spectre.build));
	pathResult = $derived<Path | null>(getPathEntry(spectre.build));

	selectFormation(key: FormationKey) {
		spectre.set.formation(key);
	}

	scaleY(raw: number): number {
		const map = FORMATION_TICK_MAP;
		const lastOfMap = map[map.length - 1];

		if (raw <= map[0].raw) return map[0].pos;
		if (raw >= lastOfMap.raw) return lastOfMap.pos;

		for (let i = 0; i < map.length - 1; i++) {
			const lower = map[i];
			const upper = map[i + 1];

			if (raw <= upper.raw) {
				const t = (raw - lower.raw) / (upper.raw - lower.raw);
				return lower.pos + t * (upper.pos - lower.pos);
			}
		}

		return 0;
	}

	getChartStyles(chartEntry: (typeof FORMATION_CHART_DATA)[number]): {
		barHeight: number;
		whiskerHeight: number;
		whiskerBottom: number;
	} {
		const spadkoemets = FORMATIONS.SPADKOEMETS;
		const posviachenyi = FORMATIONS.POSVIACHENYI;
		const barHeight = this.scaleY(chartEntry.mean);

		switch (chartEntry.key) {
			case spadkoemets: {
				return FORMATION_CHART_EDGES[spadkoemets];
			}
			case posviachenyi: {
				return {
					barHeight,
					...FORMATION_CHART_EDGES[posviachenyi],
				};
			}
			default: {
				const whiskerBottom = this.scaleY(chartEntry.lower);

				return {
					barHeight,
					whiskerHeight: this.scaleY(chartEntry.upper) - whiskerBottom,
					whiskerBottom,
				};
			}
		}
	}

	constructor() {
		$effect(() => {
			if (spectre.build.formation === undefined) {
				spectre.set.formation(FORMATION_TYPES.VYKUVANYI);
			}
		});
	}

	get activeKey(): FormationKey | null {
		return this.selectedFormation?.key ?? null;
	}

	get chartColumns(): ChartColumn[] {
		return FORMATION_CHART_DATA.map((entry) => {
			const formation = formationTable.find((f) => f.key === entry.key);

			return {
				key: entry.key,
				name: formation?.name ?? entry.key,
				...this.getChartStyles(entry),
			};
		});
	}

	get chartTicks(): ChartTick[] {
		return FORMATION_Y_TICKS.map((tick) => ({
			label: tick.label,
			pos: this.scaleY(tick.raw),
		}));
	}
}
