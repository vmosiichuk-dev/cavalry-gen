<script lang="ts">
	import { Dices, Pencil } from '@lucide/svelte';
	import { RollModeToggle } from '$lib/components/dice/index.js';
	import { Astrolabe } from '$lib/components/ui/index.js';

	type Props = {
		editHref: string;
		onDiceClick: () => void;
		spectreName: string;
	};

	let { editHref, onDiceClick, spectreName }: Props = $props();
</script>

<header class="play-header grain scanlines">
	<Astrolabe class="astrolabe-single" />

	<div aria-hidden="true" class="play-header__dots"></div>

	<div class="play-header__content">
		<div class="play-header__top">
			<a href="/spectres" class="play-header__link">
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="m15 18-6-6 6-6" />
				</svg>
				Спектри
			</a>
			<div class="play-header__top-right">
				<RollModeToggle />
			</div>
		</div>
	</div>

	<div class="play-header__footer">
		<a href={editHref} class="play-header__arrow" aria-label="Редагувати">
			<Pencil size={18} strokeWidth={2} />
		</a>

		<div>
			<span class="play-header__footer-label step-nav__mobile-subtitle">Лист персонажа</span>
			<span class="play-header__footer-label step-nav__mobile-title">{spectreName}</span>
		</div>

		<button type="button" class="play-header__arrow" onclick={onDiceClick} aria-label="Кинути кістки">
			<Dices size={18} strokeWidth={2} />
		</button>
	</div>
</header>

<style>
	.play-header {
		position: relative;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid var(--border);
	}

	:global(.astrolabe-single) {
		position: absolute;
		right: calc(50% - 80px);
		top: -0.75rem;
		transform: translateY(-50%);
		width: 160px;
		height: 160px;
		opacity: 0.3;
		pointer-events: none;
		color: var(--gold);
	}

	.play-header__dots {
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0.04;
		background-image: radial-gradient(circle at 1px 1px, var(--gold) 1px, transparent 0);
		background-size: 26px 26px;
	}

	.play-header__content {
		position: relative;
		z-index: 10;
		padding-block: 0.75rem;
		padding-inline: 1.5rem 0.75rem;
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.play-header__content {
			padding: 3.5rem 3rem;
		}
	}
	*/

	.play-header__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.play-header__top-right {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.play-header__link {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.24em;
		color: var(--muted-foreground);
		text-decoration: none;
		transition: color 0.15s ease;
	}

	.play-header__link:hover {
		color: var(--gold);
	}

	.play-header__footer {
		position: relative;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		border-top: 1px solid var(--gold-border-16);
		background: var(--surface-26-40);
		padding: 0.5rem 1.5rem;
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--muted-foreground);
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.play-header__footer {
			padding: 0.5rem 3rem;
		}
	}
	*/

	.play-header__footer > div:nth-child(2) {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-xs);
	}

	.play-header__footer-label {
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}

	.step-nav__mobile-subtitle {
		font-family: var(--font-mono);
		font-size: 10px;
		font-weight: 600;
		color: var(--gold-dim);
		text-transform: uppercase;
		letter-spacing: 0.2em;
	}

	.step-nav__mobile-title {
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--foreground);
	}

	.play-header__arrow {
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 4px;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
		flex-shrink: 0;
		color: var(--gold);
		background: var(--cav-border);
		text-decoration: none;
	}

	.play-header__arrow:hover {
		border-color: var(--gold);
		background: oklch(0.72 0.1 78 / 0.15);
	}
</style>
