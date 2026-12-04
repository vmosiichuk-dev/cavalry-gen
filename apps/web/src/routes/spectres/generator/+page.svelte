<script lang="ts">
	import { afterNavigate, beforeNavigate, goto, replaceState } from '$app/navigation';
	import {
		StepCharacteristics,
		StepDetails,
		StepEquipment,
		StepFormation,
		StepMemories,
		StepOrigin,
		SummarySheet,
	} from '$lib/components/spectre/index.js';
	import { SpectreGeneratorHeader } from '$lib/components/spectres/index.js';
	import { LL } from '$lib/i18n/index.svelte.js';
	import { AlertChoice, alertStore } from '$lib/stores/alertStore.svelte.js';
	import { spectreLibrary } from '$lib/stores/spectreLibrary.svelte.js';
	import { spectre } from '$lib/stores/spectreStore.svelte.js';
	import { toastStore } from '$lib/stores/toastStore.svelte.js';
	import { scrollToTop } from '$lib/utils/scroll.js';
	import { encodeBuild } from '$lib/utils/urlState.js';

	const safeReplaceState = (url: URL) => {
		try {
			replaceState(url, {});
		} catch {
			history.replaceState(history.state, '', url);
		}
	};

	let restored = $state(false);

	let navigatingToPlay = $state(false);
	/** True while the leave-confirmation flow is resolving or navigating away. */
	let leaving = false;

	async function goToPlayPage() {
		if (navigatingToPlay) return;
		navigatingToPlay = true;
		try {
			// save() upserts, so editing a spectre never appends a duplicate id.
			const saved = await spectreLibrary.save(spectre.snapshot);
			if (!spectre.build.savedSpectreId) {
				spectre.set.savedSpectreId(saved.id);
			}

			await goto(`/play/${saved.id}`);
		} finally {
			navigatingToPlay = false;
		}
	}

	afterNavigate(() => {
		const params = new URLSearchParams(window.location.search);
		const editId = params.get('editId');

		if (editId) {
			const loaded = spectre.loadFromLibrary(editId);
			if (!loaded) {
				spectre.restore();
			}
		} else {
			// Restore saved build (localStorage + URL params) after the initial
			// navigation has completed so the SSR output stays intact and SvelteKit's
			// router callbacks (e.g. beforeNavigate) remain functional.
			spectre.restore();
		}
		restored = true;
	});

	$effect(() => {
		if (!restored) return;

		const params = encodeBuild(spectre.build);
		const newSearch = params.toString();

		// Keep reading spectre.build above so this effect never loses its
		// reactive dependency, but do not rewrite history while a navigation
		// is in flight — a replaceState() here races the goto() issued after
		// the leave modal.
		if (leaving || newSearch === window.location.search.slice(1)) return;

		const url = new URL(window.location.href);
		url.search = newSearch;
		safeReplaceState(url);
	});

	const hasAnyProgress = (): boolean => {
		const build = spectre.build;

		const hasRolledStats = build.stats
			? Object.values(build.stats).some((stat) => stat?.rolls.some((r) => r > 0))
			: false;

		const hasOtherContent =
			build.formation !== undefined ||
			build.path !== undefined ||
			build.culture !== undefined ||
			build.profession !== undefined ||
			build.genoline !== undefined ||
			(build.equipment?.length ?? 0) > 0 ||
			build.gender !== undefined ||
			build.spectreName !== undefined ||
			build.appearance !== undefined ||
			build.talisman !== undefined ||
			build.portrait !== undefined ||
			(build.nameOverride?.trim()?.length ?? 0) > 0 ||
			build.squireName !== undefined ||
			(build.squireNameOverride?.trim()?.length ?? 0) > 0 ||
			(build.playerName?.trim()?.length ?? 0) > 0 ||
			(build.memories?.some((m) => m.trim().length > 0) ?? false);

		return hasOtherContent || hasRolledStats || (build.step ?? 1) > 1;
	};

	const hasUnsavedChanges = (): boolean => {
		const savedId = spectre.build.savedSpectreId;
		const saved = savedId ? spectreLibrary.get(savedId) : null;
		return !saved || JSON.stringify(saved.build) !== JSON.stringify(spectre.build);
	};

	const confirmLeave = async (): Promise<AlertChoice> => {
		if (!hasAnyProgress() || !hasUnsavedChanges()) {
			return AlertChoice.DISCARD;
		}

		const choice = await alertStore.ask3(
			'Незбережений прогрес',
			'Поточні зміни не внесено до реєстру.\nВи хочете зберегти зміни чи вийти без збереження Спектра?',
			{
				cancelLabel: 'Повернутись до генератора',
				extraActionLabel: 'Вийти без збереження',
				confirmLabel: 'Вийти, зберігши зміни',
			}
		);

		if (choice === AlertChoice.SAVE) {
			// upsert: updating an existing record keeps a single entry with this
			// id, so hasUnsavedChanges() becomes false and navigation is unlocked.
			const saved = await spectreLibrary.save(spectre.snapshot);
			spectre.set.savedSpectreId(saved.id);
			toastStore.show('Збережено в реєстрі', 'success');
		} else if (choice === AlertChoice.DISCARD) {
			spectre.reset();
		}

		return choice;
	};

	beforeNavigate(async (navigation) => {
		if (leaving) return;
		if (!navigation.to) return;
		if (!hasAnyProgress() || !hasUnsavedChanges()) return;

		// SvelteKit does not await beforeNavigate callbacks, so we must
		// cancel synchronously and then navigate programmatically after
		// the async modal resolves.
		navigation.cancel();
		leaving = true;

		try {
			const choice = await confirmLeave();

			if (choice === AlertChoice.CANCEL) {
				// The browser already changed the URL on back/forward. Restore the
				// generator page so cancelling does not strand the user elsewhere.
				if (navigation.type === 'popstate') {
					const from = navigation.from?.url;
					await goto(from ? `${from.pathname}${from.search}${from.hash}` : '/spectres/generator');
				}
				return;
			}

			// Use an origin-relative target: goto() does not accept external URLs.
			const to = navigation.to.url;
			await goto(`${to.pathname}${to.search}${to.hash}`);
		} catch {
			toastStore.show('Не вдалося перейти', 'error');
		} finally {
			leaving = false;
		}
	});

	const currentStep = $derived(spectre.build.step ?? 1);

	const goToStep = (step: number) => {
		if (step >= 1 && step <= 7) {
			spectre.set.step(step);
			scrollToTop();
		}
	};

	/** Read the live step at call time so an inline `currentStep + 1` closure
	 *  cannot act on a value captured during an earlier render. */
	const goToRelativeStep = (delta: number) => {
		goToStep((spectre.build.step ?? 1) + delta);
	};

	const canGoNext = $derived(spectre.isStepValid(currentStep) && currentStep < 7);
	const canGoBack = $derived(currentStep > 1);

	const ActiveStep = $derived.by(() => {
		switch (currentStep) {
			case 1:
				return StepCharacteristics;
			case 2:
				return StepFormation;
			case 3:
				return StepOrigin;
			case 4:
				return StepEquipment;
			case 5:
				return StepDetails;
			case 6:
				return StepMemories;
			case 7:
				return SummarySheet;
			default:
				return StepCharacteristics;
		}
	});
</script>

<svelte:head>
	<title>Cavalry Generator — Створення Спектра</title>
</svelte:head>

<div class="gen">
	<div class="gen__header">
		<SpectreGeneratorHeader
			currentStep={currentStep}
			onStepClick={goToStep}
			canGoForward={canGoNext}
		/>
	</div>

	<div class="gen__content">
		<ActiveStep />
	</div>

	<div class="gen__nav scanlines">
		<div class="gen__nav-group">
			<button type="button" class="gen__nav-btn" disabled={!canGoBack} onclick={() => goToRelativeStep(-1)}>
				{LL.common.back}
			</button>
		</div>

		{#if currentStep === 7}
			<span class="clip-notch-wrap">
				<button
					type="button"
					class="gen__nav-btn gen__nav-btn--primary clip-notch"
					disabled={navigatingToPlay}
					onclick={goToPlayPage}
				>
					<span class="gen__btn-content">Лист персонажа</span>
				</button>
			</span>
		{:else}
			<span class="clip-notch-wrap">
				<button type="button" class="gen__nav-btn gen__nav-btn--primary clip-notch" disabled={!canGoNext} onclick={() => goToRelativeStep(1)}>
					<span class="gen__btn-content">{LL.common.next}</span>
				</button>
			</span>
		{/if}
	</div>
</div>

<style>
	.gen__header {
		position: sticky;
		top: 0;
		z-index: 51;
		padding-block: 1rem;
		background: linear-gradient(var(--background), 98.5%, transparent);
	}

	.gen {
		width: 100%;
		max-width: 1200px;
		margin: 0 auto;
		padding: var(--space-md);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		flex: 1;
	}

	.gen:has(.gen__header) {
		padding: 0 var(--space-md) var(--space-md);
	}

	.gen__content {
		flex: 1;
		margin-top: -1rem;
	}

	.gen__content :global(h2) {
		font-size: var(--text-4xl);
	}

	.gen__nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-md);
		padding-top: var(--space-md);
		border-top: 1px solid var(--border);
		position: relative;
	}

	.gen__nav-group {
		display: flex;
		align-items: center;
		gap: var(--space-md);
	}

	.gen__nav-btn {
		padding: var(--space-sm) var(--space-lg);
		background: transparent;
		border: 1px solid var(--gold-72-50);
		border-radius: 2px;
		cursor: pointer;
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--foreground);
		transition: border-color 0.15s ease, color 0.15s ease;
	}

	.gen__nav-btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
		border-color: var(--border);
	}

	.gen__nav-btn:hover:not(:disabled) {
		border-color: var(--gold);
		color: var(--gold);
	}

	.gen__nav-btn--primary {
		position: relative;
		overflow: hidden;
		background: var(--bg-base);
		color: var(--brown-2);
		clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
		/*animation: pulse-glow 3s ease-in-out infinite;*/
	}

	.gen__nav-btn--primary::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--gradient-gold);
		opacity: 0.35;
		z-index: 0;
		transition: filter 0.2s ease;
	}

	.gen__nav-btn--primary:hover:not(:disabled) {
		border-color: var(--gold);
		box-shadow: inset 0 0 8px var(--warm-20);
	}

	.gen__nav-btn--primary:hover:not(:disabled)::after {
		filter: brightness(1.2);
	}

	.gen__nav-btn--primary:disabled {
		opacity: 0.5;
		cursor: not-allowed;
		animation: none;
	}

	.gen__nav-btn--primary:disabled::after {
		filter: none;
	}

	.gen__btn-content {
		position: relative;
		z-index: 1;
		display: flex;
		gap: var(--space-sm);
		align-items: center;
		justify-content: center;
	}
</style>