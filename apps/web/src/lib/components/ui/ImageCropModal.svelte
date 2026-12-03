<script lang="ts">
	import ImageCropper from './ImageCropper.svelte';

	type Props = {
		open: boolean;
		src: string;
		onCrop: (dataUrl: string) => void;
		onCancel: () => void;
	};

	let { open, src, onCrop, onCancel }: Props = $props();

	let cropperRef = $state<ImageCropper | null>(null);
	let processing = $state(false);

	const handleKeydown = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			onCancel();
		}
	};

	const handleCrop = () => {
		const dataUrl = cropperRef?.crop();
		if (!dataUrl) return;
		processing = true;
		onCrop(dataUrl);
		processing = false;
	};
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div class="crop-modal__backdrop" role="presentation" onclick={onCancel}>
		<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
		<div class="crop-modal__modal grain scanlines" role="dialog" aria-modal="true" tabindex="-1" onclick={(e) => e.stopPropagation()}>
			<div class="crop-modal__header">
				<span class="crop-modal__indicator"></span>
				<span class="crop-modal__title">Налаштування портрета</span>
			</div>

			<div class="crop-modal__body">
				<ImageCropper bind:this={cropperRef} {src} />
<!--				<p class="crop-modal__hint">-->
<!--					Перетягніть та збільште зображення, щоб обличчя опинилось у кадрі.-->
<!--				</p>-->
			</div>

			<div class="crop-modal__actions">
				<button
					type="button"
					class="crop-modal__btn crop-modal__btn--secondary"
					onclick={onCancel}
					disabled={processing}
				>
					Скасувати
				</button>
				<span class="clip-notch-wrap-sm">
					<button
						type="button"
						class="crop-modal__btn crop-modal__btn--primary"
						onclick={handleCrop}
						disabled={processing}
					>
						<span class="crop-modal__btn-content">
							{processing ? 'Обробка...' : 'Завантажити'}
						</span>
					</button>
				</span>
			</div>

			<div class="crop-modal__footer">
				<span>РЕДАГУВАННЯ // ПОРТРЕТ</span>
				<span class="crop-modal__status">ОЧІКУВАННЯ ДІЇ</span>
			</div>
		</div>
	</div>
{/if}

<svelte:window onkeydown={handleKeydown} />

<style>
	.crop-modal__backdrop {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--space-md);
		background: var(--surface-10-70);
		backdrop-filter: blur(4px);
		animation: backdropIn 0.2s ease-out both;
	}

	@keyframes backdropIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	.crop-modal__modal {
		position: relative;
		width: 100%;
		max-width: 26rem;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--surface-18-95);
		animation: modalIn 0.25s ease-out both;
	}

	@keyframes modalIn {
		from {
			opacity: 0;
			transform: translateY(12px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.crop-modal__header {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-md) var(--space-md) var(--space-sm);
	}

	.crop-modal__indicator {
		width: 8px;
		height: 8px;
		clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
		background: var(--gold);
		flex-shrink: 0;
		animation: pulse 2s ease-in-out infinite;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.4; }
	}

	.crop-modal__title {
		font-family: var(--font-sans);
		font-size: var(--text-lg);
		font-weight: 800;
		color: var(--foreground);
	}

	.crop-modal__body {
		padding: 0 var(--space-md) var(--space-sm);
	}

	.crop-modal__actions {
		display: flex;
		gap: var(--space-sm);
		padding: var(--space-sm) var(--space-md) var(--space-md);
	}

	.crop-modal__actions > * {
		flex: 1;
	}

	.crop-modal__btn {
		flex: 1;
		padding: 0.625rem 0.5rem;
		cursor: pointer;
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		border-radius: 2px;
		transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
	}

	.crop-modal__btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.crop-modal__btn--secondary {
		background: transparent;
		border: 1px solid var(--gold-72-40);
		color: var(--muted-foreground);
	}

	.crop-modal__btn--secondary:hover:not(:disabled) {
		border-color: var(--gold);
		color: var(--gold);
	}

	.crop-modal__btn--primary {
		position: relative;
		overflow: hidden;
		background: var(--bg-base);
		color: var(--brown-2);
		clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));
	}

	.crop-modal__btn--primary::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--gradient-gold);
		opacity: 0.35;
		z-index: 0;
		transition: filter 0.2s ease;
	}

	.crop-modal__btn--primary:hover:not(:disabled) {
		border-color: var(--gold);
		box-shadow: inset 0 0 8px var(--warm-20);
	}

	.crop-modal__btn--primary:hover:not(:disabled)::after {
		filter: brightness(1.2);
	}

	.crop-modal__btn-content {
		position: relative;
		z-index: 1;
	}

	.crop-modal__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-xs);
		border-top: 1px solid var(--gold-border-16);
		background: var(--surface-26-40);
		padding: var(--space-xs) var(--space-md);
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--muted-foreground);
	}

	.crop-modal__status {
		color: var(--gold-dim);
	}
</style>
