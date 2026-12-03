import { beforeEach, describe, expect, it } from 'vitest';
import { AlertChoice, alertStore } from './alertStore.svelte.js';

const threeLabels = {
	cancelLabel: 'Скасувати',
	extraActionLabel: 'Вийти без збереження',
	confirmLabel: 'Зберегти',
};

describe('AlertStore', () => {
	beforeEach(() => {
		// Settle anything left open by a previous test.
		alertStore.cancel();
	});

	it('resolves a two-choice confirm and cancel', async () => {
		const confirmed = alertStore.ask('Title', 'Message');
		alertStore.confirm();
		await expect(confirmed).resolves.toBe(true);

		const cancelled = alertStore.ask('Title', 'Message');
		alertStore.cancel();
		await expect(cancelled).resolves.toBe(false);
	});

	it('resolves a three-choice cancel with CANCEL', async () => {
		const pending = alertStore.ask3('Title', 'Message', threeLabels);
		alertStore.cancel();
		await expect(pending).resolves.toBe(AlertChoice.CANCEL);
	});

	it('settles the pending promise instead of hanging when a new ask replaces it', async () => {
		const first = alertStore.ask('First', 'Message');
		const second = alertStore.ask('Second', 'Message');

		await expect(first).resolves.toBe(false);
		expect(alertStore.title).toBe('Second');
		alertStore.confirm();
		await expect(second).resolves.toBe(true);
	});

	it('cancels a pending three-choice modal when it is replaced', async () => {
		const first = alertStore.ask3('First', 'Message', threeLabels);
		const second = alertStore.ask('Second', 'Message');

		await expect(first).resolves.toBe(AlertChoice.CANCEL);
		alertStore.cancel();
		await expect(second).resolves.toBe(false);
	});

	it('resolves SAVE and DISCARD from a three-choice modal', async () => {
		const saved = alertStore.ask3('Title', 'Message', threeLabels);
		alertStore.confirm();
		await expect(saved).resolves.toBe(AlertChoice.SAVE);

		const discarded = alertStore.ask3('Title', 'Message', threeLabels);
		alertStore.extraAction();
		await expect(discarded).resolves.toBe(AlertChoice.DISCARD);
	});
});
