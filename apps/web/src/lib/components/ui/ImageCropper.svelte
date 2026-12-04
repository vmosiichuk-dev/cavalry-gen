<script lang="ts">
	import type Cropper from 'cropperjs';
	import { onMount } from 'svelte';

	type Props = {
		src: string;
	};

	let { src }: Props = $props();

	const ZOOM_MAX = 3;
	const ZOOM_STEP = 0.25;

	let imageEl = $state<HTMLImageElement | null>(null);
	let cropper = $state<Cropper | null>(null);
	let zoomLevel = $state('1.00');

	const getMinScale = (instance: Cropper) => {
		const imageData = instance.getImageData();
		const cropBoxData = instance.getCropBoxData();
		if (!imageData.naturalWidth || !cropBoxData.width) return null;
		return Math.max(
			cropBoxData.width / imageData.naturalWidth,
			cropBoxData.height / imageData.naturalHeight
		);
	};

	onMount(() => {
		if (!imageEl) return;

		let cancelled = false;

		const updateZoomLevel = () => {
			if (!cropper) return;
			const minScale = getMinScale(cropper);
			if (!minScale) return;
			const imageData = cropper.getImageData();
			const canvasData = cropper.getCanvasData();
			const currentScale = canvasData.width / imageData.naturalWidth;
			zoomLevel = (currentScale / minScale).toFixed(2);
		};

		const init = async () => {
			const [CropperModule] = await Promise.all([
				import('cropperjs'),
				import('cropperjs/dist/cropper.css'),
			]);
			if (cancelled || !imageEl) return;
			const Cropper = CropperModule.default;

			cropper = new Cropper(imageEl, {
				aspectRatio: 1,
				viewMode: 1,
				dragMode: 'move',
				autoCropArea: 1,
				restore: false,
				guides: false,
				center: false,
				highlight: false,
				cropBoxMovable: false,
				cropBoxResizable: false,
				toggleDragModeOnDblclick: false,
				minCropBoxWidth: 100,
				minCropBoxHeight: 100,
				ready() {
					updateZoomLevel();
				},
				zoom(event) {
					if (!cropper) return;
					const minScale = getMinScale(cropper);
					if (!minScale) return;

					const nextScale = event.detail.ratio;
					const maxScale = minScale * ZOOM_MAX;

					if (nextScale < minScale || nextScale > maxScale) {
						event.preventDefault();
					} else {
						zoomLevel = (nextScale / minScale).toFixed(2);
					}
				},
			});
		};

		if (imageEl.complete && imageEl.naturalWidth > 0) {
			init();
		} else {
			imageEl.addEventListener('load', init, { once: true });
		}

		return () => {
			cancelled = true;
			imageEl?.removeEventListener('load', init);
			cropper?.destroy();
			cropper = null;
		};
	});

	export function crop(): string | null {
		if (!cropper) return null;
		const canvas = cropper.getCroppedCanvas({
			width: 800,
			height: 800,
			fillColor: '#000',
			imageSmoothingEnabled: true,
			imageSmoothingQuality: 'high',
		});
		return canvas.toDataURL('image/jpeg', 0.92);
	}

	export function destroy() {
		cropper?.destroy();
		cropper = null;
	}

	function zoomToLevel(level: number) {
		if (!cropper) return;
		const minScale = getMinScale(cropper);
		if (!minScale) return;
		const target = Math.min(ZOOM_MAX, Math.max(1, level));
		cropper.zoomTo(target * minScale);
	}

	function zoomIn() {
		const current = Number.parseFloat(zoomLevel);
		const next = Math.ceil((current + 0.001) / ZOOM_STEP) * ZOOM_STEP;
		if (next > ZOOM_MAX || next <= current) return;
		zoomToLevel(next);
	}

	function zoomOut() {
		const current = Number.parseFloat(zoomLevel);
		const prev = Math.floor((current - 0.001) / ZOOM_STEP) * ZOOM_STEP;
		if (prev < 1 || prev >= current) return;
		zoomToLevel(prev);
	}
</script>

<div class="cropper-wrap">
	<img bind:this={imageEl} {src} alt="" class="cropper-target" />
	<div class="cropper-zoom" aria-label="Керування масштабом">
		<button type="button" class="cropper-zoom__btn cropper-zoom__btn--in" onclick={zoomIn} aria-label="Збільшити">
			&plus;
		</button>
		<div class="cropper-zoom__value">{zoomLevel}</div>
		<button type="button" class="cropper-zoom__btn cropper-zoom__btn--out" onclick={zoomOut} aria-label="Зменшити">
			&minus;
		</button>
	</div>
</div>

<style>
	.cropper-wrap {
		position: relative;
		width: 100%;
		max-width: 100%;
		aspect-ratio: 1 / 1;
		overflow: hidden;
		border-radius: 2px;
		background: oklch(0.12 0.005 70);
	}

	.cropper-target {
		display: block;
		max-width: 100%;
		/*
		** Hide the original image node
		** to prevent the native placeholder/alt box
		** from flashing before Cropper.js wraps it.
		** Cropper.js reads natural dimensions and sets opacity itself.
		*/
		opacity: 0;
	}

	.cropper-zoom {
		position: absolute;
		right: 1px;
		bottom: 1px;
		display: grid;
		z-index: 10;
		grid-template-columns: 2.25rem 1.6375rem;
		grid-template-rows: 2.25rem 1.6375rem;
	}

	.cropper-zoom__value,
	.cropper-zoom__btn {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		border: 1px solid var(--cav-text-muted);
		background: var(--cav-bg-surface);
		width: 100%;
		height: 100%;
		color: var(--muted-foreground);
		font-family: var(--font-sans);
		font-weight: 700;
		line-height: 1;
	}

	.cropper-zoom__btn {
		font-size: .9375rem;
		cursor: pointer;
		transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
	}

	.cropper-zoom__btn--in {
		border-radius: 3px 3px 0 0;
		border-bottom: none;
		grid-row: 1;
		grid-column: 2;
	}

	.cropper-zoom__btn--out {
		border-radius: 3px 0 0 3px;
		border-right: none;
		grid-row: 2;
		grid-column: 1;
	}

	.cropper-zoom__value {
		grid-row: 2;
		grid-column: 2;
		border-radius: 0 0 3px 0;
		border-left: none;
		border-top: none;
		font-size: 0.675rem;
		padding-right: 0.125rem;
	}

	.cropper-zoom__btn:hover {
		/*border-color: var(--gold);*/
		/*color: var(--gold);*/
		/*background: oklch(0.22 0.008 68 / 0.95);*/

		/*border-color: var(--cav-glow);*/
		/*color: var(--cav-primary);*/
		color: var(--cav-text);
		/*background: var(--cav-bg-surface);*/
	}

	/* Cropper.js theming overrides */
	.cropper-wrap :global(.cropper-view-box) {
		outline-color: var(--cav-text-muted);
		outline-width: 2px;
	}

	.cropper-wrap :global(.cropper-point) {
		display: none;
	}

	.cropper-wrap :global(.cropper-line) {
		background-color: var(--gold);
	}

	.cropper-wrap :global(.cropper-modal) {
		background-color: oklch(0.1 0.005 70 / 0.85);
	}

	.cropper-wrap :global(.cropper-bg) {
		background-repeat: repeat;
	}
</style>
