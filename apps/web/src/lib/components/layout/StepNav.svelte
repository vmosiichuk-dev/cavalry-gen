<script lang="ts">
	import { CheckCheck, ChevronLeft, ChevronRight } from '@lucide/svelte';
	import { GENERATOR_STEPS, TOTAL_STEPS } from '$lib/constants/spectre.js';
	import { spectre } from '$lib/stores/spectreStore.svelte.js';

	type Props = {
		currentStep: number;
		labels?: string[];
		onStepClick: (step: number) => void;
		canGoForward?: boolean;
	};

	let {
		currentStep,
		labels = GENERATOR_STEPS.map((s) => s.label),
		onStepClick,
		canGoForward,
	}: Props = $props();

	const maxVisited = $derived(spectre.build.maxVisitedStep ?? 1);

	// Read the live step at call time. An inline `currentStep + 1` closure acts on
	// the prop value Svelte captured during an earlier render, so two fast clicks
	// can either no-op or advance twice depending on when the DOM is flushed.
	const goBack = () => {
		const step = spectre.build.step ?? currentStep;
		if (step > 1) onStepClick(step - 1);
	};

	const goForward = () => {
		const step = spectre.build.step ?? currentStep;
		const canProceed = canGoForward !== undefined ? canGoForward : step < maxVisited;
		if (step < TOTAL_STEPS && canProceed) onStepClick(step + 1);
	};
</script>

<nav class="step-nav" aria-label="Прогрес створення">
	<!-- Desktop: step cards grid -->
	<div class="step-nav__grid">
		{#each GENERATOR_STEPS as step, i}
			{@const done = i < currentStep - 1}
			{@const active = i === currentStep - 1}
			{@const clickable = i < maxVisited}
			<button
				type="button"
				class={['step-nav__card', done && 'step-nav__card--done', active && 'step-nav__card--active', clickable && 'step-nav__card--clickable']}
				disabled={!clickable}
				onclick={() => clickable && onStepClick(i + 1)}
				aria-label="Крок {i + 1}: {step.label}"
			>
				<div class="step-nav__card-inner">
					<div class="step-nav__card-header">
						<span
							class={['step-nav__hex', active && 'step-nav__hex--active', done && 'step-nav__hex--done']}
						>
							<span class="step-nav__hex-inner">
								{#if done}
									<CheckCheck size={14} strokeWidth={3} />
								{:else}
									{String(i + 1).padStart(2, '0')}
								{/if}
							</span>
						</span>
						{#if active}
							<span class="step-nav__dot" aria-hidden="true"></span>
						{/if}
					</div>
					<div class="step-nav__info">
						<p
							class={['step-nav__label', active && 'step-nav__label--active', done && 'step-nav__label--done']}
						>
							{step.label}
						</p>
						<p class="step-nav__en">{step.en}</p>
					</div>
				</div>
			</button>
		{/each}
	</div>

	<!-- Progress bar -->
	<div class="step-nav__progress">
		<div class="step-nav__progress-bg">
			<div
				class="step-nav__progress-fill"
				style="width: {(currentStep / TOTAL_STEPS) * 100}%"
			></div>
		</div>
		<span class="step-nav__progress-counter">
			{String(currentStep).padStart(2, '0')} / {String(TOTAL_STEPS).padStart(2, '0')}
		</span>
	</div>

	<!-- Mobile compact nav -->
	<div class="step-nav__mobile">
		<button
			type="button"
			class="step-nav__arrow"
			disabled={currentStep <= 1}
			onclick={goBack}
			aria-label="Назад"
		>
			<ChevronLeft size={20} strokeWidth={2} />
		</button>
		<div class="step-nav__mobile-info">
			<span class="step-nav__mobile-subtitle">{currentStep} / {TOTAL_STEPS}</span>
			<span class="step-nav__mobile-title">{labels[currentStep - 1] ?? ''}</span>
		</div>
		<button
			type="button"
			class="step-nav__arrow"
			disabled={currentStep >= TOTAL_STEPS || (canGoForward !== undefined ? !canGoForward : currentStep >= maxVisited)}
			onclick={goForward}
			aria-label="Вперед"
		>
			<ChevronRight size={20} strokeWidth={2} />
		</button>
	</div>
</nav>

<style>
	.step-nav {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		width: 100%;
	}

	/* Desktop step cards */
	.step-nav__grid {
		display: none;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--space-xs);
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.step-nav__grid {
			display: grid;
			grid-template-columns: repeat(7, 1fr);
		}
	}
	*/

	.step-nav__card {
		display: flex;
		background: var(--border);
		padding: 1px;
		clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
		cursor: default;
		color: var(--foreground);
		text-align: left;
		font-family: inherit;
		transition: background 0.15s ease;
	}

	.step-nav__card-inner {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
		padding: var(--space-sm);
		background: oklch(0.26 0.009 68 / 0.2);
		clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
		transition: background 0.15s ease;
	}

	.step-nav__card--clickable {
		cursor: pointer;
		background: var(--gold-72-30);
	}

	.step-nav__card--clickable:hover {
		background: var(--gold-76-50);
	}

	.step-nav__card--clickable:hover .step-nav__card-inner {
		background: var(--surface-26-30);
	}

	.step-nav__card--done {
		background: oklch(0.58 0.07 76 / 0.4);
	}

	.step-nav__card--done .step-nav__card-inner {
		background: var(--surface-26-40);
	}

	.step-nav__card--active {
		background: oklch(0.74 0.1 80 / 0.6);
		box-shadow: 0 0 0 1px var(--gold-72-40), 0 0 24px var(--gold-72-25);
	}

	.step-nav__card--active .step-nav__card-inner {
		background: oklch(0.74 0.1 80 / 0.1);
	}

	.step-nav__card:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.step-nav__card-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.step-nav__hex {
		display: flex;
		width: 1.75rem;
		height: 1.5rem;
		clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
		background: oklch(0.72 0.05 78 / 0.35);
		padding: 1px;
	}

	.step-nav__hex-inner {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
		background: transparent;
		font-family: var(--font-mono);
		font-size: 10px;
		font-weight: 700;
		color: var(--muted-foreground);
	}

	.step-nav__hex--done {
		background: oklch(0.58 0.07 76 / 0.5);
	}

	.step-nav__hex--done .step-nav__hex-inner {
		background: oklch(0.58 0.07 76 / 0.3);
		color: var(--gold);
	}

	.step-nav__hex--active {
		background: oklch(0.74 0.1 80 / 0.7);
	}

	.step-nav__hex--active .step-nav__hex-inner {
		background: var(--gold);
		color: var(--primary-foreground);
	}

	.step-nav__dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--gold);
		box-shadow: 0 0 18px var(--gold-glow-55);
		animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.5; }
	}

	.step-nav__label {
		font-family: var(--font-sans);
		font-size: 11px;
		font-weight: 600;
		line-height: 1.2;
		color: var(--muted-foreground);
		margin: 0;
	}

	.step-nav__label--active {
		color: var(--foreground);
	}

	.step-nav__label--done {
		color: var(--foreground);
		opacity: 0.8;
	}

	.step-nav__en {
		font-family: var(--font-mono);
		font-size: 8px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--muted-foreground);
		margin: 0;
	}

	/* Progress track */
	.step-nav__progress {
		display: none;
		align-items: center;
		gap: var(--space-sm);
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.step-nav__progress {
			display: flex;
		}
	}
	*/

	.step-nav__progress-bg {
		flex: 1;
		height: 3px;
		overflow: hidden;
		border-radius: 9999px;
		background: var(--secondary);
	}

	.step-nav__progress-fill {
		height: 100%;
		border-radius: 9999px;
		background: linear-gradient(to right, var(--gold-dim), var(--gold));
		transition: width 0.2s ease;
	}

	.step-nav__progress-counter {
		font-family: var(--font-mono);
		font-size: 10px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--gold-dim);
		flex-shrink: 0;
	}

	/* Mobile compact nav */
	.step-nav__mobile {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
		padding: 0;
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.step-nav__mobile {
			display: none;
		}
	}
	*/

	.step-nav__arrow {
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 4px;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: border-color 0.15s ease, color 0.15s ease;
		flex-shrink: 0;
		color: var(--gold);
		background-color: var(--cav-border);
	}

	.step-nav__arrow:hover:not(:disabled) {
		border-color: var(--gold);
	}

	.step-nav__arrow:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.step-nav__mobile-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-xs);
		min-width: 0;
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
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
</style>