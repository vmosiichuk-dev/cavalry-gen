import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NO_PORTRAIT_PATH } from '$lib/constants/spectre.js';
import { spectre } from '$lib/stores/spectreStore.svelte.js';
import { DetailsStepForm } from './detailsStep.svelte.js';

vi.mock('$lib/utils/imageUpload.js', async (importOriginal) => {
	const original = await importOriginal<typeof import('$lib/utils/imageUpload.js')>();
	return {
		...original,
		resizeImage: vi.fn(async (_dataUrl: string, _maxDimension?: number, _quality?: number) => {
			return 'data:image/jpeg;base64,resized';
		}),
	};
});

const CUSTOM_PORTRAIT = 'data:image/jpeg;base64,abc123';

class MockFileReader {
	result: string | ArrayBuffer | null = null;

	readAsDataURL(_file: File) {
		this.result = 'data:image/jpeg;base64,mock';
		setTimeout(() => this.onload?.(), 0);
	}

	onload: (() => void) | null = null;
	onerror: (() => void) | null = null;
}

class MockImage {
	onload: (() => void) | null = null;
	onerror: (() => void) | null = null;
	width = 100;
	height = 100;
	naturalWidth = 100;
	naturalHeight = 100;
	crossOrigin = '';

	set src(_value: string) {
		setTimeout(() => this.onload?.(), 0);
	}
}

describe('DetailsStepForm', () => {
	beforeEach(() => {
		globalThis.FileReader = MockFileReader as unknown as typeof FileReader;
		globalThis.Image = MockImage as unknown as typeof Image;
		spectre.build = {
			stats: {
				som: { rolls: [3, 3, 3], total: 0 },
				mot: { rolls: [3, 3, 3], total: 0 },
				koh: { rolls: [3, 3, 3], total: 0 },
				tsil: { rolls: [3, 3, 3], total: 0 },
			},
		};
	});

	describe('carouselPortraits', () => {
		it('places the no-portrait placeholder first when no custom upload exists', () => {
			spectre.build.gender = 'male';
			const form = new DetailsStepForm();
			expect(form.carouselPortraits[0]).toBe(NO_PORTRAIT_PATH);
			expect(form.carouselPortraits.length).toBe(form.visiblePortraits.length + 1);
		});

		it('places a stored custom upload before the placeholder and built-ins', () => {
			spectre.build.gender = 'female';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			const form = new DetailsStepForm();
			expect(form.carouselPortraits[0]).toBe(CUSTOM_PORTRAIT);
			expect(form.carouselPortraits[1]).toBe(NO_PORTRAIT_PATH);
			expect(form.carouselPortraits.length).toBe(form.visiblePortraits.length + 2);
			expect(form.hasCustomPortrait).toBe(true);
		});

		it('treats a saved custom portrait with a storage ID as available', () => {
			spectre.build.gender = 'female';
			spectre.build.customPortrait = 'https://convex.example.com/portrait-123.jpg';
			spectre.build.customPortraitStorageId = 'storage-123';
			const form = new DetailsStepForm();
			expect(form.hasCustomPortrait).toBe(true);
			expect(form.carouselPortraits[0]).toBe('https://convex.example.com/portrait-123.jpg');
		});

		it('scrolls to the placeholder when no portrait is selected and a custom upload exists', () => {
			spectre.build.gender = 'male';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			const form = new DetailsStepForm();
			expect(form.carouselInitialIndex).toBe(1);
		});

		it('keeps the custom upload available after selecting a built-in portrait', () => {
			spectre.build.gender = 'male';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			spectre.build.portrait = '/images/spectre-male-0.jpg';
			const form = new DetailsStepForm();
			expect(form.carouselPortraits[0]).toBe(CUSTOM_PORTRAIT);
			expect(form.carouselPortraits[2]).toBe('/images/spectre-male-0.jpg');
			expect(form.isCustomPortraitSelected).toBe(false);
		});
	});

	describe('selectPortraitByIndex', () => {
		it('selects the custom upload at index 0 when it exists', () => {
			spectre.build.gender = 'female';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			const form = new DetailsStepForm();
			form.selectPortraitByIndex(0);
			expect(spectre.build.portrait).toBe(CUSTOM_PORTRAIT);
		});

		it('selects no-portrait at index 1 when a custom upload exists', () => {
			spectre.build.gender = 'male';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			spectre.build.portrait = '/images/spectre-male-2.jpg';
			const form = new DetailsStepForm();
			form.selectPortraitByIndex(1);
			expect(spectre.build.portrait).toBe('');
			expect(form.isNoPortrait).toBe(true);
		});

		it('selects no-portrait at index 0 when no custom upload exists', () => {
			spectre.build.gender = 'male';
			const form = new DetailsStepForm();
			form.selectPortraitByIndex(0);
			expect(spectre.build.portrait).toBe('');
			expect(form.isNoPortrait).toBe(true);
		});

		it('selects a built-in portrait after the placeholder slides', () => {
			spectre.build.gender = 'male';
			const form = new DetailsStepForm();
			form.selectPortraitByIndex(2);
			expect(spectre.build.portrait).toBe(form.visiblePortraits[1]);
		});

		it('selects a built-in portrait after custom and placeholder slides', () => {
			spectre.build.gender = 'male';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			const form = new DetailsStepForm();
			form.selectPortraitByIndex(3);
			expect(spectre.build.portrait).toBe(form.visiblePortraits[1]);
		});
	});

	describe('gender switching', () => {
		it('resets a built-in portrait that is not available in the new gender', () => {
			spectre.build.gender = 'male';
			spectre.build.portrait = '/images/spectre-male-0.jpg';
			const form = new DetailsStepForm();
			spectre.set.gender('female');
			expect(spectre.build.portrait).toBe('');
			expect(form.isNoPortrait).toBe(true);
		});

		it('keeps a selected custom portrait when switching gender', () => {
			spectre.build.gender = 'male';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			spectre.build.portrait = CUSTOM_PORTRAIT;
			const form = new DetailsStepForm();
			spectre.set.gender('female');
			expect(spectre.build.portrait).toBe(CUSTOM_PORTRAIT);
			expect(form.hasCustomPortrait).toBe(true);
		});
	});

	describe('selectedPortraitLabel', () => {
		it('labels the no-portrait placeholder', () => {
			spectre.build.gender = 'male';
			const form = new DetailsStepForm();
			expect(form.selectedPortraitLabel).toBe('Без портрета');
		});

		it('labels a custom upload only when it is selected', () => {
			spectre.build.gender = 'female';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			spectre.build.portrait = CUSTOM_PORTRAIT;
			const form = new DetailsStepForm();
			expect(form.selectedPortraitLabel).toBe('Власний портрет');
		});

		it('does not label a stored custom upload when a built-in portrait is selected', () => {
			spectre.build.gender = 'male';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			spectre.build.portrait = '/images/spectre-male-0.jpg';
			const form = new DetailsStepForm();
			expect(form.selectedPortraitLabel).toBeNull();
		});

		it('does not label built-in portraits', () => {
			spectre.build.gender = 'male';
			spectre.build.portrait = '/images/spectre-male-0.jpg';
			const form = new DetailsStepForm();
			expect(form.selectedPortraitLabel).toBeNull();
		});
	});

	describe('startFileUpload', () => {
		it('sets an error for an invalid file type', async () => {
			const form = new DetailsStepForm();
			const file = new File(['not an image'], 'portrait.txt', { type: 'text/plain' });
			await form.startFileUpload(file);
			expect(form.uploadError).toContain('Дозволені формати');
			expect(form.cropModalOpen).toBe(false);
		});

		it('sets an error for an oversized file', async () => {
			const form = new DetailsStepForm();
			const file = new File(['x'], 'big.jpg', { type: 'image/jpeg' });
			Object.defineProperty(file, 'size', { value: 3 * 1024 * 1024 });
			await form.startFileUpload(file);
			expect(form.uploadError).toContain('Файл завеликий');
			expect(form.cropModalOpen).toBe(false);
		});

		it('opens the crop modal with a data URL for a valid file', async () => {
			const form = new DetailsStepForm();
			const file = new File(['x'], 'portrait.jpg', { type: 'image/jpeg' });
			await form.startFileUpload(file);
			expect(form.uploadError).toBeNull();
			expect(form.cropModalOpen).toBe(true);
			expect(form.cropModalSource).toMatch(/^data:image\/jpeg;base64,/);
		});
	});

	describe('finishCroppedUpload', () => {
		it('resizes the cropped image and sets it as the custom portrait', async () => {
			const form = new DetailsStepForm();
			const dataUrl =
				'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCfAB//2Q==';
			await form.finishCroppedUpload(dataUrl);
			expect(spectre.build.customPortrait).toMatch(/^data:image\/jpeg;base64,/);
			expect(spectre.build.portrait).toBe(spectre.build.customPortrait);
			expect(form.cropModalOpen).toBe(false);
			expect(form.cropModalSource).toBeNull();
		});
	});

	describe('closeCropModal', () => {
		it('closes the modal and clears the source', () => {
			const form = new DetailsStepForm();
			form.cropModalOpen = true;
			form.cropModalSource = 'data:image/jpeg;base64,abc';
			form.closeCropModal();
			expect(form.cropModalOpen).toBe(false);
			expect(form.cropModalSource).toBeNull();
		});
	});

	describe('clearUpload', () => {
		it('removes the stored custom portrait and clears selection when it was selected', () => {
			spectre.build.gender = 'female';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			spectre.build.portrait = CUSTOM_PORTRAIT;
			const form = new DetailsStepForm();
			form.uploadError = 'some error';
			form.clearUpload();
			expect(spectre.build.portrait).toBe('');
			expect(spectre.build.customPortrait).toBeUndefined();
			expect(spectre.build.customPortraitStorageId).toBeUndefined();
			expect(form.uploadError).toBeNull();
		});

		it('removes the stored custom portrait but keeps the current built-in selection', () => {
			spectre.build.gender = 'male';
			spectre.build.customPortrait = CUSTOM_PORTRAIT;
			spectre.build.portrait = '/images/spectre-male-0.jpg';
			const form = new DetailsStepForm();
			form.clearUpload();
			expect(spectre.build.portrait).toBe('/images/spectre-male-0.jpg');
			expect(spectre.build.customPortrait).toBeUndefined();
		});
	});
});
