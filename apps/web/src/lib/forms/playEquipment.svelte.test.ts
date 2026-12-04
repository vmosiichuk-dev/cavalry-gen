import type { SpectreBuild } from '@cavalry-gen/shared-types';
import { beforeEach, describe, expect, it } from 'vitest';
import { PlayEquipmentForm } from './playEquipment.svelte.js';

const createBuild = (): SpectreBuild => ({
	stats: {
		som: { rolls: [3, 3, 3], total: 3 },
		mot: { rolls: [3, 3, 3], total: 3 },
		koh: { rolls: [3, 3, 3], total: 3 },
		tsil: { rolls: [3, 3, 3], total: 3 },
	},
});

describe('PlayEquipmentForm', () => {
	let build: SpectreBuild;
	let changeCalls: SpectreBuild[];
	let form: PlayEquipmentForm;

	beforeEach(() => {
		build = createBuild();
		changeCalls = [];
		form = new PlayEquipmentForm(
			() => build,
			(b) => {
				build = b;
				changeCalls.push(b);
			}
		);
	});

	it('starts with no equipment and max rolls remaining', () => {
		expect(form.build.equipment).toBeUndefined();
		expect(form.rollsRemaining).toBe(6);
	});

	it('picks an item by index and adds it to equipment', () => {
		form.pick(0);
		expect(build.equipment).toHaveLength(1);
		expect(build.equipment?.[0].table).toBe('armor');
		expect(build.equipment?.[0].source).toBe('chosen');
		expect(changeCalls).toHaveLength(1);
	});

	it('removes an item by index', () => {
		form.pick(0);
		form.pick(1);
		expect(build.equipment).toHaveLength(2);
		form.remove(1);
		expect(build.equipment).toHaveLength(1);
		expect(changeCalls.length).toBeGreaterThanOrEqual(2);
	});

	it('does not pick when rolls remaining is zero', () => {
		for (let i = 0; i < 6; i++) {
			form.pick(0);
		}
		expect(build.equipment).toHaveLength(6);
		form.pick(0);
		expect(build.equipment).toHaveLength(6);
	});

	it('validates physical input for gear as two digits 1-6', () => {
		form.setActiveType('gear');
		form.currentState.input = '11';
		expect(form.isPhysicalInputValid()).toBe(true);
		form.currentState.input = '66';
		expect(form.isPhysicalInputValid()).toBe(true);
		form.currentState.input = '07';
		expect(form.isPhysicalInputValid()).toBe(false);
		form.currentState.input = '70';
		expect(form.isPhysicalInputValid()).toBe(false);
	});

	it('validates physical input for armor/weapons as 1-6', () => {
		form.setActiveType('armor');
		form.currentState.input = '3';
		expect(form.isPhysicalInputValid()).toBe(true);
		form.currentState.input = '7';
		expect(form.isPhysicalInputValid()).toBe(false);
		form.currentState.input = '0';
		expect(form.isPhysicalInputValid()).toBe(false);
	});

	it('calls onItemAdded and onItemRemoved callbacks', () => {
		const added: number[] = [];
		const removed: number[] = [];
		form = new PlayEquipmentForm(
			() => build,
			(b) => {
				build = b;
				changeCalls.push(b);
			},
			{
				onItemAdded: (index) => added.push(index),
				onItemRemoved: (index) => removed.push(index),
			}
		);

		form.pick(0);
		expect(added).toContain(0);

		form.remove(0);
		expect(removed).toContain(0);
	});

	it('calls onItemRemoved with the index when removing an item', () => {
		const removed: number[] = [];
		build.equipment = [{ source: 'chosen', table: 'armor', slots: 1 }];
		form = new PlayEquipmentForm(
			() => build,
			(b) => {
				build = b;
				changeCalls.push(b);
			},
			{
				onItemRemoved: (index) => removed.push(index),
			}
		);

		form.remove(0);
		expect(build.equipment).toHaveLength(0);
		expect(removed).toContain(0);
	});
});
