<script lang="ts">
	import { RollModeToggle } from '$lib/components/dice/index.js';
	import { StepNav } from '$lib/components/layout/index.js';
	import { Astrolabe } from '$lib/components/ui/index.js';

	type Props = {
		currentStep: number;
		onStepClick: (step: number) => void;
		canGoForward?: boolean;
	};

	let { currentStep, onStepClick, canGoForward }: Props = $props();
</script>

<header class="generator-header grain scanlines">
	<Astrolabe class="astrolabe-single" />

	<div
		aria-hidden="true"
		class="generator-header__dots"
	></div>

	<div class="generator-header__content">
		<div class="generator-header__top">
			<a href="/spectres" class="generator-header__link">
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="m15 18-6-6 6-6" />
				</svg>
				Спектри
			</a>
			<div class="generator-header__top-right">
				<RollModeToggle />
			</div>
		</div>
	</div>

	<div class="generator-header__footer">
		<StepNav
			{currentStep}
			{onStepClick}
			{canGoForward}
		/>
	</div>
</header>

<style>
	.generator-header {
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

	.generator-header__dots {
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0.04;
		background-image: radial-gradient(circle at 1px 1px, var(--gold) 1px, transparent 0);
		background-size: 26px 26px;
	}

	.generator-header__content {
		position: relative;
		z-index: 10;
		/*padding: 2.5rem 1.5rem;*/
		/*padding: .75rem;*/
		padding-block: .75rem;
		padding-inline: 1.5rem 0.75rem;
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.generator-header__content {
			padding: 3.5rem 3rem;
		}
	}
	*/

	.generator-header__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.generator-header__top-right {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.generator-header__link {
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

	.generator-header__link:hover {
		color: var(--gold);
	}

	.generator-header__footer {
		position: relative;
		z-index: 10;
		display: flex;
		flex-wrap: wrap;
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
		.generator-header__footer {
			padding: 0.5rem 3rem;
		}
	}
	*/
</style>