export type ImageValidationResult = { ok: true } | { ok: false; error: string };

type ImageValidationOptions = {
	maxBytes?: number;
	types?: string[];
};

export function validateImageFile(
	file: File,
	{
		maxBytes = 2 * 1024 * 1024,
		types = ['image/jpeg', 'image/png', 'image/webp'],
	}: ImageValidationOptions = {}
): ImageValidationResult {
	if (!types.includes(file.type)) {
		return {
			ok: false,
			error: `Дозволені формати: ${types.map((t) => t.replace('image/', '')).join(', ')}`,
		};
	}
	if (file.size > maxBytes) {
		return { ok: false, error: `Файл завеликий (макс. ${Math.round(maxBytes / 1024 / 1024)} МБ)` };
	}
	return { ok: true };
}

export function readImageAsDataUrl(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(new Error('Не вдалося прочитати файл'));
		reader.readAsDataURL(file);
	});
}

export function resizeImage(dataUrl: string, maxDimension = 800, quality = 0.85): Promise<string> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			let { width, height } = img;
			if (width > maxDimension || height > maxDimension) {
				const ratio = Math.min(maxDimension / width, maxDimension / height);
				width = Math.round(width * ratio);
				height = Math.round(height * ratio);
			}

			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext('2d');
			if (!ctx) {
				reject(new Error('Canvas context недоступний'));
				return;
			}
			ctx.drawImage(img, 0, 0, width, height);
			resolve(canvas.toDataURL('image/jpeg', quality));
		};
		img.onerror = () => reject(new Error('Не вдалося завантажити зображення'));
		img.src = dataUrl;
	});
}
