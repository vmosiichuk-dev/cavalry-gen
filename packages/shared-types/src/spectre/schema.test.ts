import { describe, expect, it } from 'vitest';
import { SavedSpectreSchema, SpectreBuildSchema } from './schema.js';

describe('SpectreBuildSchema.step', () => {
	it('accepts the full 1–7 wizard range', () => {
		for (const step of [1, 2, 3, 4, 5, 6, 7]) {
			expect(SpectreBuildSchema.safeParse({ step }).success).toBe(true);
		}
	});

	it('rejects steps outside the 1–7 wizard range', () => {
		expect(SpectreBuildSchema.safeParse({ step: 0 }).success).toBe(false);
		expect(SpectreBuildSchema.safeParse({ step: 8 }).success).toBe(false);
	});

	it('leaves step optional', () => {
		expect(SpectreBuildSchema.safeParse({}).success).toBe(true);
	});
});

describe('SavedSpectreSchema', () => {
	it('accepts a build on the final summary step', () => {
		const saved = {
			id: 'id',
			createdAt: 'now',
			updatedAt: 'now',
			name: 'Тест',
			build: { step: 7 },
		};
		expect(SavedSpectreSchema.safeParse(saved).success).toBe(true);
	});
});
