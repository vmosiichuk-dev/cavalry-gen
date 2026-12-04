<script lang="ts">
	import type { SpectreBuild } from '@cavalry-gen/shared-types';
	import { ArrowBigDownDash, Link, Printer } from '@lucide/svelte';
	import { resolveSpectreName } from '$lib/utils/resolveName.js';

	type Props = {
		open: boolean;
		build: SpectreBuild;
		onClose: () => void;
	};

	let { open, build, onClose }: Props = $props();

	const copyUrl = () => {
		if (typeof navigator !== 'undefined') {
			navigator.clipboard.writeText(window.location.href).catch(() => {});
		}
	};

	const printSheet = () => {
		if (typeof window !== 'undefined') {
			window.print();
		}
	};

	const downloadPdf = async () => {
		const pdfMake = (await import('pdfmake/build/pdfmake')).default;
		const { generateSpectrePdf } = await import('$lib/pdf/spectreSheet.js');
		const { loadPdfFonts } = await import('$lib/pdf/fonts.js');

		await loadPdfFonts(pdfMake as unknown as Record<string, unknown>);

		const doc = generateSpectrePdf(build);
		const name = resolveSpectreName(build);

		pdfMake.createPdf(doc).download(`spectre_${name}.pdf`);
	};
</script>

{#if open}
	<div class="share__overlay" onclick={onClose} role="presentation"></div>

	<div class="share__sheet" role="dialog" aria-label="Поділитися">
		<div class="share__handle" onclick={onClose} role="button" tabindex="0" onkeydown={(e) => e.key === 'Enter' && onClose()}></div>

		<div class="share__options">
			<button type="button" class="share__option" onclick={() => { copyUrl(); onClose(); }}>
				<Link size={20} strokeWidth={2} />
				<span>Копіювати посилання</span>
			</button>

			<button type="button" class="share__option" onclick={() => { downloadPdf(); onClose(); }}>
				<ArrowBigDownDash size={20} strokeWidth={2} />
				<span>Завантажити PDF</span>
			</button>

			<button type="button" class="share__option" onclick={() => { onClose(); setTimeout(() => printSheet(), 50); }}>
				<Printer size={20} strokeWidth={2} />
				<span>Роздрукувати</span>
			</button>
		</div>

		<button type="button" class="share__cancel" onclick={onClose}>Скасувати</button>
	</div>
{/if}

<style>
	.share__overlay {
		position: fixed;
		inset: 0;
		background: var(--black-40);
		z-index: 50;
		animation: fadeIn 0.2s ease;
	}

	.share__sheet {
		position: fixed;
		bottom: 50px;
		left: 0;
		right: 0;
		background: var(--background);
		border-radius: 2px var(--radius-md) 0 0;
		padding: var(--space-sm) var(--space-md) var(--space-lg);
		z-index: 51;
		animation: slideUp 0.2s ease;
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.share__handle {
		width: 2.5rem;
		height: 0.25rem;
		background: var(--border);
		border-radius: 2px;
		align-self: center;
		cursor: pointer;
	}

	.share__options {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.share__option {
		display: flex;
		align-items: center;
		gap: var(--space-md);
		padding: var(--space-md);
		background: transparent;
		border: none;
		border-radius: 2px;
		cursor: pointer;
		font-family: inherit;
		font-size: var(--text-base);
		color: var(--foreground);
		width: 100%;
		text-align: left;
	}

	.share__option:hover {
		background: var(--popover);
	}

	.share__option :global(svg) {
		width: 1.5rem;
		height: 1.5rem;
		flex-shrink: 0;
		color: var(--gold);
	}

	.share__cancel {
		padding: var(--space-md);
		background: var(--popover);
		border: none;
		border-radius: 2px;
		cursor: pointer;
		font-family: inherit;
		font-size: var(--text-base);
		color: var(--foreground);
		font-weight: 700;
		width: 100%;
	}

	.share__cancel:hover {
		background: var(--border);
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes slideUp {
		from { transform: translateY(100%); }
		to { transform: translateY(0); }
	}
</style>