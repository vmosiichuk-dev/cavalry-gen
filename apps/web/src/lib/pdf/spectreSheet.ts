import type { SpectreBuild, Stat } from '@cavalry-gen/shared-types';
import { EQUIPMENT_TABLES } from '@cavalry-gen/shared-types';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import {
	computeOverload,
	getAppearanceEntry,
	getCapacity,
	getCultureEntry,
	getDisplayName,
	getFormationEntry,
	getGenolineEntry,
	getPathEntry,
	getProfessionEntry,
	getSquireDisplayName,
	getTalismanEntry,
} from '$lib/utils/buildEntries.js';

/**
 * Generate a pdfmake document definition for a Spectre character sheet booklet.
 * Landscape A4 with content on the right half and a decorative frame on the left.
 */
export const generateSpectrePdf = (build: SpectreBuild): TDocumentDefinitions => {
	const cultureResult = getCultureEntry(build);
	const formationResult = getFormationEntry(build);
	const pathResult = getPathEntry(build);
	const appearanceResult = getAppearanceEntry(build);
	const talismanResult = getTalismanEntry(build);
	const professionResult = getProfessionEntry(build);
	const genolineResult = getGenolineEntry(build);

	const displayName = getDisplayName(build);
	const squireDisplayName = getSquireDisplayName(build, 'не відомо');

	const stats = build.stats ?? {};
	const som = stats.som?.total ?? 0;
	const capacity = getCapacity(som);

	const totalSlots =
		EQUIPMENT_TABLES.baseline.reduce((sum, item) => sum + item.slots, 0) +
		(build.equipment ?? []).reduce((sum, item) => sum + (item.slots ?? 1), 0);
	const mobPenalty = computeOverload(totalSlots - capacity);

	const stk = som > 0 ? 6 + som : undefined;
	const mob = stats.mot?.total ? 13 + stats.mot.total - mobPenalty : undefined;
	const alostasisMax = stats.tsil?.total ? stats.tsil.total + 1 : undefined;

	const formatCharacteristic = (char?: Stat): string => {
		if (!char) return '—';
		if (char.rolls) {
			const formatted = char.rolls
				.map((r) => (r === 6 ? `${r}(+2)` : r >= 4 ? `${r}(+1)` : String(r)))
				.join(', ');
			return `${char.total} (3к6 [${formatted}])`;
		}
		return String(char.total);
	};

	const equipmentRows =
		build.equipment && build.equipment.length > 0
			? build.equipment.map((item) => [item.name ?? item.table, String(item.slots ?? 1)])
			: [['—', '—']];

	const memoryRows = (() => {
		const memories = build.memories ?? [];
		const rows: string[][] = [];
		for (let i = 0; i < 5; i++) {
			rows.push([memories[i] ?? '']);
		}
		return rows;
	})();

	const thinBorderLayout = {
		hLineWidth: () => 0.5,
		vLineWidth: () => 0.5,
		hLineColor: () => '#4a4238',
		vLineColor: () => '#4a4238',
	};

	return {
		pageSize: { width: 841.89, height: 595.28 },
		pageMargins: [30, 30, 30, 30],
		defaultStyle: {
			font: 'NotoSans',
			fontSize: 9,
			color: '#2a2420',
		},
		content: [
			{
				columns: [
					{
						width: 380,
						canvas: [
							{ type: 'rect', x: 0, y: 0, w: 380, h: 535, lineColor: '#4a4238', lineWidth: 1 },
							{ type: 'rect', x: 12, y: 12, w: 356, h: 511, lineColor: '#6a6258', lineWidth: 0.5 },
							// Corner accents
							{ type: 'line', x1: 0, y1: 0, x2: 30, y2: 0, lineColor: '#8a8278', lineWidth: 2 },
							{ type: 'line', x1: 0, y1: 0, x2: 0, y2: 30, lineColor: '#8a8278', lineWidth: 2 },
							{ type: 'line', x1: 380, y1: 0, x2: 350, y2: 0, lineColor: '#8a8278', lineWidth: 2 },
							{ type: 'line', x1: 380, y1: 0, x2: 380, y2: 30, lineColor: '#8a8278', lineWidth: 2 },
							{ type: 'line', x1: 0, y1: 535, x2: 30, y2: 535, lineColor: '#8a8278', lineWidth: 2 },
							{ type: 'line', x1: 0, y1: 535, x2: 0, y2: 505, lineColor: '#8a8278', lineWidth: 2 },
							{
								type: 'line',
								x1: 380,
								y1: 535,
								x2: 350,
								y2: 535,
								lineColor: '#8a8278',
								lineWidth: 2,
							},
							{
								type: 'line',
								x1: 380,
								y1: 535,
								x2: 380,
								y2: 505,
								lineColor: '#8a8278',
								lineWidth: 2,
							},
						],
					},
					{
						width: '*',
						stack: [
							// 1. Header
							{
								text: displayName,
								style: 'header',
							},
							{
								columns: [
									{ text: `Гравець: ${build.playerName ?? '—'}`, width: '*' },
									{ text: `Зброєносець: ${squireDisplayName}`, width: '*' },
								],
								margin: [0, 0, 0, 8],
							},
							// 2. Characteristics
							{ text: 'Характеристики', style: 'sectionHeader' },
							{
								table: {
									widths: ['25%', '25%', '25%', '25%'],
									body: [
										[
											{ text: 'СОМ', style: 'charLabel' },
											{ text: 'МОТ', style: 'charLabel' },
											{ text: 'КОГ', style: 'charLabel' },
											{ text: 'ЦІЛ', style: 'charLabel' },
										],
										[
											formatCharacteristic(stats.som),
											formatCharacteristic(stats.mot),
											formatCharacteristic(stats.koh),
											formatCharacteristic(stats.tsil),
										],
									],
								},
								layout: thinBorderLayout,
								margin: [0, 0, 0, 6],
							},
							// 3. Formation
							{ text: 'Становлення', style: 'sectionHeader' },
							{
								table: {
									widths: ['30%', '70%'],
									body: [
										['Формація', formationResult?.name ?? build.formation ?? '—'],
										['Шлях пробудження', pathResult?.name ?? '—'],
										['Здібність', formationResult?.ability ?? '—'],
									],
								},
								layout: thinBorderLayout,
								margin: [0, 0, 0, 6],
							},
							// 4. Culture
							{ text: 'Походження', style: 'sectionHeader' },
							{
								table: {
									widths: ['30%', '70%'],
									body: [
										['Культура', cultureResult?.name ?? '—'],
										['Професія', professionResult?.name ?? '—'],
										...(genolineResult ? [['Генолінія', genolineResult.name]] : []),
									],
								},
								layout: thinBorderLayout,
								margin: [0, 0, 0, 6],
							},
							// 5. Equipment
							{ text: 'Спорядження', style: 'sectionHeader' },
							{
								table: {
									widths: ['*', 'auto'],
									body: [
										[
											{ text: 'Предмет', style: 'tableHeader' },
											{ text: 'СЛ', style: 'tableHeader' },
										],
										...equipmentRows,
									],
								},
								layout: thinBorderLayout,
								margin: [0, 0, 0, 6],
							},
							// 6. Parameters
							{ text: 'Параметри', style: 'sectionHeader' },
							{
								table: {
									widths: ['25%', '25%', '25%', '25%'],
									body: [
										[
											{ text: 'СТК', style: 'paramLabel' },
											{ text: 'МОБ', style: 'paramLabel' },
											{ text: 'Алостаз макс.', style: 'paramLabel' },
											{ text: 'Місткість', style: 'paramLabel' },
										],
										[
											stk !== undefined ? String(stk) : '—',
											mob !== undefined
												? `${mob}${mobPenalty > 0 ? ` (-${mobPenalty})` : ''}`
												: '—',
											alostasisMax !== undefined ? String(alostasisMax) : '—',
											`${totalSlots} / ${capacity} СЛ`,
										],
									],
								},
								layout: thinBorderLayout,
								margin: [0, 0, 0, 6],
							},
							// 7. Details
							{ text: 'Деталі', style: 'sectionHeader' },
							{
								table: {
									widths: ['30%', '70%'],
									body: [
										['Зовнішність', appearanceResult?.trait ?? '—'],
										['Талісман', talismanResult?.name ?? '—'],
									],
								},
								layout: thinBorderLayout,
								margin: [0, 0, 0, 6],
							},
							// 8. Memories
							{ text: 'Спогади', style: 'sectionHeader' },
							{
								table: {
									widths: ['100%'],
									heights: [16, 16, 16, 16, 16],
									body: memoryRows,
								},
								layout: thinBorderLayout,
								margin: [0, 0, 0, 6],
							},
							// 9. Notes
							{ text: 'Примітки', style: 'sectionHeader' },
							{
								table: {
									widths: ['100%'],
									heights: [60],
									body: [['']],
								},
								layout: thinBorderLayout,
							},
						],
					},
				],
				columnGap: 20,
			},
		],
		styles: {
			header: {
				fontSize: 16,
				bold: true,
				margin: [0, 0, 0, 4],
				color: '#2a2420',
			},
			sectionHeader: {
				fontSize: 10,
				bold: true,
				margin: [0, 4, 0, 2],
				color: '#4a4238',
			},
			charLabel: {
				bold: true,
				fontSize: 8,
				color: '#6a6258',
			},
			paramLabel: {
				bold: true,
				fontSize: 8,
				color: '#6a6258',
			},
			tableHeader: {
				bold: true,
				fontSize: 8,
				color: '#6a6258',
			},
		},
	};
};
