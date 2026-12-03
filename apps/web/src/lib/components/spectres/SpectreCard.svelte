<script lang="ts">
	import type { FormationKey, SavedSpectre } from '@cavalry-gen/shared-types';
	import { formationTable } from '@cavalry-gen/shared-types';
	import { ChevronDown } from '@lucide/svelte';
	import { Collapsible } from 'bits-ui';
	import gsap from 'gsap';
	import type { Snippet } from 'svelte';
	import { NO_PORTRAIT_PATH } from '$lib/constants/spectre.js';
	import {
		getAppearanceEntry,
		getCultureEntry,
		getFormationEntry,
		getGenolineEntry,
		getPathEntry,
		getProfessionEntry,
		getSquireDisplayName,
		getTalismanEntry,
	} from '$lib/utils/buildEntries.js';
	import { lowercaseFirst } from '$lib/utils/format';
	import { resolveSpectreName } from '$lib/utils/resolveName.js';

	type Props = {
		spectre: SavedSpectre;
		index: number;
		isNew?: boolean;
		designation?: string;
		bonuses?: Snippet;
		stats?: Snippet;
		footer?: Snippet;
	};

	let { spectre, index, isNew = false, designation, bonuses, stats, footer }: Props = $props();

	let cardEl: HTMLElement | undefined = $state();
	let hasAnimated = false;
	let detailsOpen = $state(false);

	$effect(() => {
		if (isNew && cardEl && !hasAnimated) {
			hasAnimated = true;
			gsap.fromTo(
				cardEl,
				{ opacity: 0, scale: 0.92, y: 24 },
				{ opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }
			);
			cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
		}
	});

	const FORMATION_GENDERED: Record<FormationKey, { male: string; female: string }> = {
		spadkoemets: { male: 'Спадкоємець', female: 'Спадкоємиця' },
		probudzhenyi: { male: 'Пробуджений', female: 'Пробуджена' },
		vykuvanyi: { male: 'Викуваний', female: 'Викувана' },
		posviachenyi: { male: 'Посвячений', female: 'Посвячена' },
	};

	const CULTURE_PREPOSITION: Record<string, string> = {
		Гіпернавти: 'з Гіпернавтів',
		'Кочівник порожнечі': 'з Кочівників порожнечі',
		Кінетики: 'з Кінетиків',
		Екзоплемена: 'з Екзоплемен',
		Простолюд: 'з Простолюду',
		'Вигнанці Периферії': 'з Вигнанців Периферії',
		'Клани Тургару': 'з Кланів Тургару',
		Будівельники: 'з Будівельників',
		'Вільнороджені Стрижня': 'з Вільнороджених Стрижня',
	};

	const GENDER_SVG: Record<string, { viewBox: string; path: string }> = {
		male: {
			viewBox: '-64 0 512 512',
			path: 'M372 64h-79c-10.7 0-16 12.9-8.5 20.5l16.9 16.9-80.7 80.7c-22.2-14-48.5-22.1-76.7-22.1C64.5 160 0 224.5 0 304s64.5 144 144 144 144-64.5 144-144c0-28.2-8.1-54.5-22.1-76.7l80.7-80.7 16.9 16.9c7.6 7.6 20.5 2.2 20.5-8.5V76c0-6.6-5.4-12-12-12zM144 384c-44.1 0-80-35.9-80-80s35.9-80 80-80 80 35.9 80 80-35.9 80-80 80z',
		},
		female: {
			viewBox: '-112 0 512 512',
			path: 'M288 176c0-79.5-64.5-144-144-144S0 96.5 0 176c0 68.5 47.9 125.9 112 140.4V368H76c-6.6 0-12 5.4-12 12v40c0 6.6 5.4 12 12 12h36v36c0 6.6 5.4 12 12 12h40c6.6 0 12-5.4 12-12v-36h36c6.6 0 12-5.4 12-12v-40c0-6.6-5.4-12-12-12h-36v-51.6c64.1-14.5 112-71.9 112-140.4zm-224 0c0-44.1 35.9-80 80-80s80 35.9 80 80-35.9 80-80 80-80-35.9-80-80z',
		},
		androgyne: {
			viewBox: '-112 0 512 512',
			path: 'M288 208c0-44.2-19.9-83.7-51.2-110.1 2.5-1.8 4.9-3.8 7.2-5.8 24.7-21.2 39.8-48.8 43.2-78.8.9-7.1-4.7-13.3-11.9-13.3h-40.5C229 0 224.1 4.1 223 9.8c-2.4 12.5-9.6 24.3-20.7 33.8C187 56.8 166.3 64 144 64s-43-7.2-58.4-20.4C74.5 34.1 67.4 22.3 64.9 9.8 63.8 4.1 58.9 0 53.2 0H12.7C5.5 0-.1 6.2.8 13.3 4.2 43.4 19.2 71 44 92.2c2.3 2 4.7 3.9 7.2 5.8C19.9 124.3 0 163.8 0 208c0 68.5 47.9 125.9 112 140.4V400H76c-6.6 0-12 5.4-12 12v40c0 6.6 5.4 12 12 12h36v36c0 6.6 5.4 12 12 12h40c6.6 0 12-5.4 12-12v-36h36c6.6 0 12-5.4 12-12v-40c0-6.6-5.4-12-12-12h-36v-51.6c64.1-14.5 112-71.9 112-140.4zm-224 0c0-44.1 35.9-80 80-80s80 35.9 80 80-35.9 80-80 80-80-35.9-80-80z',
		},
	};

	const formatDesignationId = (id: string): string => id.split('-')[1] ?? id;

	const resolvedDesignation = $derived(
		designation
			? `${designation}·${formatDesignationId(spectre.id)}`
			: `СПЕКТР·${formatDesignationId(spectre.id)}`
	);

	const portrait = $derived.by(() => {
		if (spectre.build.portrait) return spectre.build.portrait;
		return NO_PORTRAIT_PATH;
	});

	const formationName = $derived.by(() => {
		const f = spectre.build.formation;
		if (!f) return 'Невідомий типаж';
		const gendered = FORMATION_GENDERED[f];
		if (gendered) {
			return spectre.build.gender === 'female' ? gendered.female : gendered.male;
		}
		const entry = formationTable.find((x) => x.key === f);
		return entry?.name ?? 'Невідомий типаж';
	});

	const cultureName = $derived.by(() => {
		const entry = getCultureEntry(spectre.build);
		if (!entry) return '';
		return CULTURE_PREPOSITION[entry.name] ?? entry.name;
	});

	const background = $derived.by(() => {
		return cultureName ? `${formationName} ${cultureName}` : formationName;
	});

	const displayName = $derived(resolveSpectreName(spectre.build));

	/* ---------- collapsible detail fields ---------- */

	const formationEntryName = $derived(getFormationEntry(spectre.build)?.name ?? '');
	const professionName = $derived(getProfessionEntry(spectre.build)?.name ?? '');
	const professionDescription = $derived(getProfessionEntry(spectre.build)?.description ?? '');
	const pathName = $derived(getPathEntry(spectre.build)?.name ?? '');
	const pathDescription = $derived(getPathEntry(spectre.build)?.description ?? '');
	const genolineName = $derived(getGenolineEntry(spectre.build)?.name ?? '');
	const appearanceName = $derived(getAppearanceEntry(spectre.build)?.trait ?? '');
	const talismanName = $derived(getTalismanEntry(spectre.build)?.name ?? '');
	const squireName = $derived(getSquireDisplayName(spectre.build, ''));

	const genderIcon = $derived.by(() => {
		switch (spectre.build.gender) {
			case 'male':
				return 'male';
			case 'female':
				return 'female';
			case 'other':
				return 'androgyne';
			default:
				return null;
		}
	});

	const squireGenderIcon = $derived.by(() => {
		switch (spectre.build.squireGender) {
			case 'male':
				return 'male';
			case 'female':
				return 'female';
			case 'other':
				return 'androgyne';
			default:
				return null;
		}
	});
</script>

<article bind:this={cardEl} class="spectre-card grain">
	<!-- Portrait -->
	<div class="spectre-card__portrait-wrap scanlines">
		<img
			src={portrait}
			alt="Портрет спектра {displayName}"
			class="spectre-card__portrait"
			loading="lazy"
		/>
		<div aria-hidden="true" class="spectre-card__portrait-tint"></div>
		<div aria-hidden="true" class="spectre-card__portrait-color"></div>

		<!-- Designation overlay -->
		<div class="spectre-card__portrait-overlay">
			<span class="spectre-card__designation">{resolvedDesignation}</span>
		</div>
	</div>

	<!-- Identity -->
	<div class="spectre-card__body">
		<div class="spectre-card__identity">
			<div class="spectre-card__name-row">
				<h3 class="spectre-card__name">{displayName}</h3>

				{#if genderIcon}
					<span class="spectre-card__gender-icon-wrap">
						<svg
							class="spectre-card__gender-icon"
							viewBox={GENDER_SVG[genderIcon].viewBox}
							aria-hidden="true"
						>
							<defs>
								<linearGradient
									id="gender-gradient-{spectre.id}"
									x1="0"
									y1="0"
									x2="0"
									y2="1"
								>
									<stop offset="0%" stop-color="oklch(0.82 0.1 84)" />
									<stop offset="45%" stop-color="oklch(0.7 0.1 78)" />
									<stop offset="100%" stop-color="oklch(0.52 0.07 72)" />
								</linearGradient>
							</defs>
							<path d={GENDER_SVG[genderIcon].path} fill="url(#gender-gradient-{spectre.id})" />
						</svg>
					</span>
				{/if}
			</div>
		</div>

		<Collapsible.Root bind:open={detailsOpen}>
			<div class="spectre-card__chassis-row">
				<span class={['spectre-card__chassis', detailsOpen && 'spectre-card__chassis--open']}>{background}</span>
				<Collapsible.Trigger>
					{#snippet child({ props })}
						<button
							{...props}
							class={['spectre-card__details-trigger', detailsOpen && 'spectre-card__details-trigger--open']}
							aria-label="Деталі"
						>
							<span
								class={['spectre-card__details-chevron', detailsOpen && 'spectre-card__details-chevron--open']}
							>
								<ChevronDown size={14} />
							</span>
						</button>
					{/snippet}
				</Collapsible.Trigger>
			</div>
			<Collapsible.Content class="spectre-card__collapsible">
				<div class={['spectre-card__details-list', bonuses && 'spectre-card__details-list--with-bonuses']}>
					{#if genolineName}
						<div class="spectre-card__detail-row">
							<span class="spectre-card__detail-label">Генолінія:</span>
							<span class="spectre-card__detail-value">{genolineName}</span>
						</div>
					{/if}
					{#if professionName}
						<div class="spectre-card__detail-row">
							<span class="spectre-card__detail-label">Професія:</span>
							<span class="spectre-card__detail-value">{professionName}</span>
							{#if professionDescription}
								<p class="spectre-card__detail-value__description">{professionDescription}</p>
							{/if}
						</div>
					{/if}
					{#if pathName}
						<div class="spectre-card__detail-row">
							<span class="spectre-card__detail-label">Шлях пробудження:</span>
							<span class="spectre-card__detail-value">{pathName}</span>
							{#if pathDescription}
								<p class="spectre-card__detail-value__description">{pathDescription}</p>
							{/if}
						</div>
					{/if}
					{#if appearanceName}
						<div class="spectre-card__detail-row">
							<span class="spectre-card__detail-label">Зовнішність:</span>
							<span class="spectre-card__detail-value">{appearanceName}</span>
						</div>
					{/if}
					{#if talismanName}
						<div class="spectre-card__detail-row">
							<span class="spectre-card__detail-label">Талісман:</span>
							<span class="spectre-card__detail-value">{talismanName}</span>
						</div>
					{/if}
					{#if squireName}
						<div class="spectre-card__detail-row spectre-card__detail-row--squire">
							<span class="spectre-card__detail-label">Зброєносець:</span>
							<span class="spectre-card__detail-value">{squireName}</span>
							{#if squireGenderIcon}
								<svg
									class="spectre-card__squire-gender-icon"
									viewBox={GENDER_SVG[squireGenderIcon].viewBox}
									aria-hidden="true"
								>
									<path
										d={GENDER_SVG[squireGenderIcon].path}
										fill="url(#gender-gradient-{spectre.id})"
									/>
								</svg>
							{/if}
						</div>
					{/if}
				</div>
			</Collapsible.Content>
		</Collapsible.Root>

		{#if bonuses}
			<div class="spectre-card__bonuses">
				{@render bonuses()}
			</div>
		{/if}

		{#if stats}
			{@render stats()}
		{/if}

		{#if footer}
			{@render footer()}
		{/if}
	</div>
</article>

<style>
	.spectre-card {
		position: relative;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--surface-21-70);
		transition: border-color 0.2s ease;
	}

	.spectre-card__portrait-wrap {
		position: relative;
		aspect-ratio: 5 / 4;
		overflow: hidden;
		border-bottom: 1px solid var(--gold-border-16);
	}

	.spectre-card__portrait {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: right center;
		filter: saturate(0.85);
	}

	.spectre-card__portrait-tint {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to top,
			oklch(0.205 0.009 68 / 0.97),
			oklch(0.205 0.009 68 / 0.25),
			transparent
		);
		mix-blend-mode: multiply;
	}

	.spectre-card__portrait-color {
		position: absolute;
		inset: 0;
		background: oklch(0.16 0.008 70 / 0.25);
		mix-blend-mode: color;
	}

	.spectre-card__portrait-overlay {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		padding: 0.75rem;
	}

	.spectre-card__designation {
		clip-path: polygon(0 0, 100% 0, 100% 70%, calc(100% - 12px) 100%, 0 100%);
		background: oklch(0.16 0.008 70 / 0.8);
		padding: 0.25rem 0.5rem;
		font-family: var(--font-mono);
		font-size: 9px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--gold);
		backdrop-filter: blur(4px);
	}

	.spectre-card__body {
		position: relative;
		z-index: 20;
		padding: 1rem;
	}

	.spectre-card__identity {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.spectre-card__name-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		width: 100%;
	}

	.spectre-card__name {
		font-size: 1.75rem;
		text-transform: uppercase;
		line-height: 1;
		background: linear-gradient(
			180deg,
			var(--gold-light) 0%,
			var(--gold-70) 45%,
			var(--gold-dark) 100%
		);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		word-break: break-word;
	}

	.spectre-card__gender-icon-wrap {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		margin-right: -7px;
	}

	.spectre-card__gender-icon {
		width: 1.75rem;
		height: 1.75rem;
	}

	.spectre-card__chassis-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-top: 0.25rem;
	}

	.spectre-card__chassis {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		color: var(--muted-foreground);
		text-wrap: balance;
		font-weight: 600;
		transition: color 0.2s ease;
	}

	.spectre-card__chassis--open {
		color: var(--cav-text);
	}

	/* ---------- collapsible details ---------- */

	.spectre-card__details-trigger {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		background: none;
		border: none;
		cursor: pointer;
		color: var(--muted-foreground);
		transition: color 0.15s ease;
		flex-shrink: 0;
	}

	.spectre-card__details-trigger:hover {
		color: var(--cav-text);
	}

	.spectre-card__details-trigger:focus-visible {
		outline: 2px solid var(--gold);
		outline-offset: 2px;
	}

	.spectre-card__details-trigger--open {
		color: var(--cav-text);
	}

	.spectre-card__details-chevron {
		display: inline-flex;
		transition: transform 0.2s ease;
	}

	.spectre-card__details-chevron--open {
		transform: rotate(180deg);
	}

	:global(.spectre-card__collapsible) {
		overflow: hidden;
	}

	:global(.spectre-card__collapsible[data-state='open']) {
		animation: collapsible-down 0.2s ease-out;
	}

	:global(.spectre-card__collapsible[data-state='closed']) {
		animation: collapsible-up 0.2s ease-out;
	}

	@keyframes collapsible-down {
		from {
			height: 0;
		}
		to {
			height: var(--bits-collapsible-content-height);
		}
	}

	@keyframes collapsible-up {
		from {
			height: var(--bits-collapsible-content-height);
		}
		to {
			height: 0;
		}
	}

	.spectre-card__details-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.5rem 0;
	}

	.spectre-card__details-list--with-bonuses .spectre-card__detail-row:last-child {
		border-bottom: none;
		padding-bottom: 0;
	}

	.spectre-card__detail-row {
		display: grid;
		justify-content: flex-start;
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		border-bottom: 1px dashed var(--cav-bg-elevated);
		padding-bottom: 4px;
	}

	.spectre-card__detail-label {
		color: var(--muted-foreground);
		flex-shrink: 0;
	}

	.spectre-card__detail-value {
		word-break: break-word;
		font-weight: 600;
		color: var(--cav-text);
	}

	.spectre-card__detail-value__description {
		color: var(--cav-accent);
		margin: 0.25rem 0 0 0;
		font-size: 10px;
		line-height: 1.4;
		font-family: var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.14em;
	}

	.spectre-card__detail-row--squire {
		position: relative;
		padding-right: 2.5rem;
	}

	.spectre-card__squire-gender-icon {
		position: absolute;
		right: 0;
		filter: grayscale(1);
		width: 1.5rem;
		height: 1.5rem;
		margin-top: 0.25rem;
	}

	/* ---------- bonuses ---------- */

	.spectre-card__bonuses {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-top: 0.5rem;
		margin-top: 0.5rem;
		border-top: 1px dashed var(--cav-bg-elevated);
	}

	.spectre-card__bonuses :global(.spectre-card__detail-row) {
		display: grid;
		justify-content: flex-start;
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		border-bottom: 1px dashed var(--cav-bg-elevated);
		padding-bottom: 4px;
	}

	.spectre-card__bonuses :global(.spectre-card__detail-row:last-child) {
		border-bottom: none;
		padding-bottom: 0;
	}

	.spectre-card__bonuses :global(.spectre-card__detail-label) {
		color: var(--muted-foreground);
	}

	.spectre-card__bonuses :global(.spectre-card__detail-value__description) {
		color: var(--cav-accent);
		margin: 0.25rem 0 0 0;
		font-size: 10px;
		line-height: 1.4;
		font-family: var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.14em;
	}
</style>
