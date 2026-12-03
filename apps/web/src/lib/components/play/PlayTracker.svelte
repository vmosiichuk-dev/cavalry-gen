<script lang="ts">
	import { ChevronDown, ChevronUp, Minus, Plus } from '@lucide/svelte';
	import gsap from 'gsap';
	import { tick } from 'svelte';
	import { Panel, PanelHeader, SlotBar } from '$lib/components/ui/index.js';
	import type { PlayTabController } from '$lib/controllers/playTab.svelte.js';
	import { AlertChoice, alertStore } from '$lib/stores/alertStore.svelte.js';
	import { toastStore } from '$lib/stores/toastStore.svelte.js';
	import { leader, splitTail } from '$lib/utils/leader.js';

	type Props = {
		controller: PlayTabController;
	};

	let { controller }: Props = $props();

	const BALANCE_LIMIT = 5;

	type AttrItem = {
		id: 'somatics' | 'motorics' | 'cognition' | 'integrity' | 'mobility' | 'stability' | 'feedback';
		key: 'som' | 'mot' | 'koh' | 'tsil' | 'mob' | 'stk' | 'backlash';
		label: string;
		highlighted?: boolean;
		tone: 'brass' | 'indigo' | 'teal' | 'armor' | 'rust';
		value: number;
		base?: number;
		baseMax?: number;
	};

	const characteristics = $derived<AttrItem[]>([
		{
			id: 'somatics',
			key: 'som',
			label: 'Соматика',
			tone: 'brass',
			value: controller.effectiveStatTotal('som'),
			base: controller.baseStatTotal('som'),
		},
		{
			id: 'motorics',
			key: 'mot',
			label: 'Моторика',
			tone: 'brass',
			value: controller.effectiveStatTotal('mot'),
			base: controller.baseStatTotal('mot'),
		},
		{
			id: 'cognition',
			key: 'koh',
			label: 'Когніція',
			tone: 'indigo',
			value: controller.effectiveStatTotal('koh'),
			base: controller.baseStatTotal('koh'),
		},
		{
			id: 'integrity',
			key: 'tsil',
			label: 'Цілісність',
			tone: 'indigo',
			value: controller.effectiveStatTotal('tsil'),
			base: controller.baseStatTotal('tsil'),
		},
		{
			id: 'mobility',
			key: 'mob',
			label: 'Мобільність',
			highlighted: true,
			tone: 'brass',
			value: controller.mobCurrent,
		},
	]);

	const stateAttrs = $derived<AttrItem[]>([
		{
			id: 'stability',
			key: 'stk',
			label: 'Стійкість',
			highlighted: true,
			tone:
				(controller.playState.stkCurrent ?? controller.stkMax) <= controller.stkMax / 2
					? 'rust'
					: 'brass',
			value: controller.playState.stkCurrent ?? controller.stkMax,
			baseMax: controller.stkMax,
		},
		{
			id: 'feedback',
			key: 'backlash',
			label: 'Віддача',
			tone: 'rust',
			value: controller.playState.backlashCurrent ?? 0,
		},
	]);

	let phraseDraft = $state('');
	let registryOpen = $state(false);
	let barEl = $state<HTMLDivElement | null>(null);
	let inputEl = $state<HTMLInputElement | null>(null);
	let overflowAnimating = $state(false);
	let transferring = $state(false);
	/** Re-entrancy lock for handlers that await a confirm modal. */
	let actionPending = $state(false);

	const alostasisCurrent = $derived(controller.alostasisCurrent);
	const alostasisMax = $derived(controller.alostasisMax);
	const alostasisPhrases = $derived(controller.alostasisPhrases);
	const alostasisCanConvert = $derived(alostasisCurrent > 0 && !overflowAnimating);
	const backlashCurrent = $derived(controller.playState.backlashCurrent ?? 0);

	const askAddAlostasis = async () => {
		if (transferring || actionPending) return;

		const phrase = phraseDraft.trim();
		if (!phrase) {
			inputEl?.focus();
			return;
		}

		const willOverflow = alostasisCurrent >= alostasisMax;
		const oldest = alostasisPhrases[0] ?? '';

		actionPending = true;
		let confirmed: boolean;
		try {
			confirmed = await alertStore.ask(
				willOverflow ? 'Провал понад максимум' : 'Зафіксувати провал',
				willOverflow
					? `Пул заповнено (${alostasisCurrent} з ${alostasisMax}). Новий провал буде зафіксовано, а найдавніший запис «${oldest}» перетвориться у Віддачу.`
					: `Зафіксувати провал?\n«${phrase}»`,
				{ confirmLabel: 'Зафіксувати', cancelLabel: 'Скасувати' }
			);
		} finally {
			actionPending = false;
		}
		if (!confirmed) return;

		transferring = true;
		try {
			controller.addAlostasisPhrase(phrase);
			phraseDraft = '';

			if (willOverflow) {
				await playOverflowTransfer();
			} else {
				toastStore.show('Провал зафіксовано', 'success');
			}
		} finally {
			transferring = false;
		}
	};

	const playOverflowTransfer = async () => {
		overflowAnimating = true;
		await tick();

		const cell = barEl?.querySelector('.slot-bar__block--over') as HTMLElement | null;
		if (cell) {
			await new Promise<void>((resolve) => {
				gsap
					.timeline({ onComplete: resolve })
					.fromTo(
						cell,
						{ opacity: 0.15, scaleX: 0.55 },
						{ opacity: 1, scaleX: 1, duration: 0.33, ease: 'power2.out' }
					)
					.to(cell, { opacity: 0.3, repeat: 6, yoyo: true, duration: 0.33 })
					.to(cell, { opacity: 0, duration: 0.33, ease: 'power2.in' }, '+=0.22');
			});
			gsap.set(cell, { clearProps: 'opacity,transform' });
		}

		const converted = controller.convertOverflowToBacklash();
		overflowAnimating = false;
		transferring = false;
		if (converted > 0) {
			toastStore.show(`Перетворено у Віддачу: ${converted}`, 'success');
		}
	};

	const askSpendAlostasis = async (index: number) => {
		if (transferring || actionPending) return;
		actionPending = true;
		try {
			const phrase = alostasisPhrases[index - 1] ?? '';
			const currentResonance = controller.resonanceCount;
			const choice = await alertStore.ask3(
				'Витратити пункт Алостазу?',
				`Ви можете витратити пункт Алостазу під час пілотування Катафракту та обрати перевагу, списавши провал (досвід, який зчитає Ядро).\nУ випадку вибору пункту резонансу, поясніть, як обраний досвід допомагає у цій перевірці.\n\n«${phrase}».`,
				{
					cancelLabel: 'Скасувати витрату',
					extraActionLabel: '+1 пункт резонансу',
					confirmLabel: 'Здібність Становлення',
					extraActionDisabled: currentResonance >= BALANCE_LIMIT,
				}
			);
			if (choice === AlertChoice.CANCEL) return;

			// Both confirms spend the failure; only the benefit differs.
			controller.spendAlostasis(index);

			if (choice === AlertChoice.DISCARD) {
				if (controller.resonanceCount < BALANCE_LIMIT) controller.addResonance();
				toastStore.show('Пункт Алостазу списано · +1 Резонанс', 'success');
			} else {
				toastStore.show('Пункт Алостазу списано · Здібність Становлення', 'success');
			}
		} finally {
			actionPending = false;
		}
	};

	const askConvertAllAlostasis = async () => {
		if (alostasisCurrent <= 0 || transferring || actionPending) return;
		actionPending = true;
		try {
			const confirmed = await alertStore.ask(
				'Конвертувати Алостаз у Віддачу?',
				`Кожен пункт Алостазу не витрачений під час пілотування, на момент де-синхронізації з Катафрактом, має перетворитися на Віддачу.\nПеретворити всі провали у мітки Віддачі?\n(+${alostasisCurrent}, Міток Віддачі після конвертації: ${backlashCurrent + alostasisCurrent})`,
				{ confirmLabel: 'КОНВЕРТУВАТИ', cancelLabel: 'Скасувати' }
			);
			if (!confirmed) return;
			const converted = controller.convertAllToBacklash();
			if (converted > 0) {
				toastStore.show(`Перетворено у Віддачу: ${converted}`, 'success');
			}
		} finally {
			actionPending = false;
		}
	};

	const resonanceCount = $derived(controller.resonanceCount);
	const dissonanceCount = $derived(controller.dissonanceCount);
	const balance = $derived(resonanceCount - dissonanceCount);

	function modifierFor(attr: AttrItem) {
		if ('base' in attr && attr.base !== undefined) {
			return attr.value - attr.base;
		}
		if ('baseMax' in attr && attr.baseMax !== undefined) {
			return attr.value - attr.baseMax;
		}
		return undefined;
	}

	async function handleDecreaseAttr(attr: AttrItem) {
		if (actionPending) return;
		switch (attr.key) {
			case 'stk':
				controller.adjustStk(-1);
				break;
			case 'som':
			case 'koh':
			case 'mot':
				controller.adjustStat(attr.key, -1);
				break;
			case 'tsil': {
				const nextMax = controller.previewAlostasisMax(-1);
				if (nextMax < alostasisMax && alostasisCurrent > nextMax) {
					actionPending = true;
					try {
						const lost = alostasisCurrent - nextMax;
						const confirmed = await alertStore.ask(
							'Зниження Цілісності',
							`Максимум Алостазу зменшиться. ${lost} найдавніших провалів буде перетворено у Віддачу. Продовжити?`,
							{ confirmLabel: 'Знизити', cancelLabel: 'Скасувати' }
						);
						if (!confirmed) return;
						controller.adjustStat('tsil', -1);
						const converted = controller.convertOverflowToBacklash();
						if (converted > 0) {
							toastStore.show(`Перетворено у Віддачу: ${converted}`, 'success');
						}
					} finally {
						actionPending = false;
					}
					return;
				}
				controller.adjustStat('tsil', -1);
				break;
			}
			case 'backlash':
				controller.adjustBacklash(-1);
				break;
			case 'mob':
				controller.adjustMob(-1);
				break;
		}
	}

	function handleIncreaseAttr(attr: AttrItem) {
		if (actionPending) return;
		switch (attr.key) {
			case 'stk':
				controller.adjustStk(1);
				break;
			case 'som':
			case 'koh':
			case 'mot':
			case 'tsil':
				controller.adjustStat(attr.key, 1);
				break;
			case 'backlash':
				controller.adjustBacklash(1);
				break;
			case 'mob':
				controller.adjustMob(1);
				break;
		}
	}

	function canDecreaseAttr(attr: AttrItem) {
		if (attr.key === 'mob') {
			return controller.playState.mobAdjustment > controller.mobAdjustmentMin;
		}
		return attr.value > 0;
	}

	function canIncreaseAttr(attr: AttrItem) {
		if (attr.key === 'mob') {
			return controller.playState.mobAdjustment < controller.mobAdjustmentMax;
		}
		if (attr.key === 'stk') return attr.value < controller.stkMax;
		return true;
	}

	function handleResonanceDecrease() {
		if (resonanceCount > 0) controller.removeResonance();
	}

	function handleResonanceIncrease() {
		if (resonanceCount < BALANCE_LIMIT) controller.addResonance();
	}

	function handleDissonanceDecrease() {
		if (dissonanceCount > 0) controller.removeDissonance();
	}

	function handleDissonanceIncrease() {
		if (dissonanceCount < BALANCE_LIMIT) controller.addDissonance();
	}
</script>

{#snippet AttrCard(attr: AttrItem)}
	{@const mod = modifierFor(attr)}
	<article
		class={[
			'tracker-card',
			'tracker-card--' + attr.id,
			attr.highlighted && 'tracker-card--highlighted',
			'tracker-card--' + attr.tone,
		]}
	>
		<div class={['tracker-card__inner', attr.highlighted && 'tracker-card__inner--highlighted']}>
			{#if attr.highlighted}
				<div class="tracker-card-header">
					<span class="tracker-card-title">{attr.label}</span>
					{#if attr.key === 'stk' && mod !== undefined && mod < 0}
						<span class="tracker-mod tracker-mod--negative">{mod}</span>
					{:else if attr.key === 'mob' && controller.boundedMobAdjustment !== 0}
						<span
							class={['tracker-mod', controller.boundedMobAdjustment < 0 && 'tracker-mod--negative']}
						>
							{controller.boundedMobAdjustment > 0 ? `+${controller.boundedMobAdjustment}` : controller.boundedMobAdjustment}
						</span>
					{/if}
				</div>

				<div class="tracker-reticle">
					<div class="tracker-reticle__ticks" aria-hidden="true">
						<span></span><span></span><span></span><span></span><span></span><span></span><span></span>
					</div>

					<div class="tracker-reticle__center">
						<output aria-label={`${attr.label}: ${attr.value}`} class="tracker-highlighted-value">{attr.value}</output>
					</div>

					<div class="tracker-reticle__actions">
						<button
							type="button"
							class="tracker-step-btn"
							aria-label={`Збільшити: ${attr.label}`}
							onclick={() => handleIncreaseAttr(attr)}
							disabled={!canIncreaseAttr(attr)}
						>+</button>
						<button
							type="button"
							class="tracker-step-btn"
							aria-label={`Зменшити: ${attr.label}`}
							onclick={() => handleDecreaseAttr(attr)}
							disabled={!canDecreaseAttr(attr)}
						>−</button>
					</div>
				</div>

				{#if attr.key === 'mob'}
					<div
						class={['tracker-card-header tracker-card-footer', controller.mobPenalty > 0 && 'tracker-card-footer--visible']}
					>
						<span class="tracker-mod tracker-mod--negative">-{controller.mobPenalty}</span>
						<span class="tracker-card-title">Навантаження</span>
					</div>
				{/if}
			{:else}
				<div class="tracker-card-header">
					<span class="tracker-card-title">{attr.label}</span>
					{#if mod !== undefined && mod !== 0}
						<span
							class={['tracker-mod', mod < 0 && 'tracker-mod--negative']}
						>
							{mod > 0 ? `+${mod}` : mod}
						</span>
					{/if}
				</div>

				<div class="tracker-normal-row">
					{@render StepButton({ label: attr.label, direction: 'decrease', onClick: () => handleDecreaseAttr(attr), disabled: !canDecreaseAttr(attr) })}
					<output aria-label={`${attr.label}: ${attr.value}`} class="tracker-normal-value">{attr.value}</output>
					{@render StepButton({ label: attr.label, direction: 'increase', onClick: () => handleIncreaseAttr(attr), disabled: !canIncreaseAttr(attr) })}
				</div>
			{/if}
		</div>
	</article>
{/snippet}

<Panel standalone class="grain">
	<PanelHeader title="Характеристики" />
	<div class="tracker-body">
		<div class="tracker-grid tracker-grid--characteristics">
			{#each characteristics as attr}
				{@render AttrCard(attr)}
			{/each}
		</div>
	</div>
</Panel>

<Panel standalone class="grain">
	<PanelHeader title="Поточний стан" />
	<div class="tracker-body">
		<div class="tracker-grid tracker-grid--state">
			{#each stateAttrs as attr}
				{@render AttrCard(attr)}
			{/each}

			<article class="tracker-card tracker-card--brass tracker-card--resonance">
				<div class="tracker-card__inner tracker-card__inner--resonance">
					<div class="tracker-resonance-body">
						<div class="tracker-balance-block">
							<div class="tracker-balance-row">
								{@render StepButton({ label: 'Резонанс', direction: 'decrease', onClick: handleResonanceDecrease, disabled: resonanceCount === 0 })}
								<span class="tracker-balance-value tracker-balance-value--gold">{resonanceCount}</span>
								{@render StepButton({ label: 'Резонанс', direction: 'increase', onClick: handleResonanceIncrease, disabled: resonanceCount === BALANCE_LIMIT })}
							</div>
							<span class="tracker-balance-label tracker-balance-label--gold">Резонанс</span>
						</div>
						{@render VerticalBalanceMeter({ balance })}
						<div class="tracker-balance-block">
							<span class="tracker-balance-label tracker-balance-label--rust">Дисонанс</span>
							<div class="tracker-balance-row">
								{@render StepButton({ label: 'Дисонанс', direction: 'decrease', onClick: handleDissonanceDecrease, disabled: dissonanceCount === 0, className: 'tracker-step-btn--dissonance' })}
								<span class="tracker-balance-value tracker-balance-value--rust">{dissonanceCount}</span>
								{@render StepButton({ label: 'Дисонанс', direction: 'increase', onClick: handleDissonanceIncrease, disabled: dissonanceCount === BALANCE_LIMIT, className: 'tracker-step-btn--dissonance' })}
							</div>
						</div>
					</div>
				</div>
			</article>

			<article class="tracker-card tracker-card--alostasis">
				<div class="tracker-card__inner tracker-card__inner--alostasis">
					<!-- SlotBar Capacity Readout -->
					<div class="tracker-alostasis-bar-wrap" bind:this={barEl}>
						<SlotBar
							capacity={alostasisMax}
							totalSlots={alostasisCurrent}
							label="Алостаз"
							value={`${alostasisCurrent} / ${alostasisMax}`}
							showOverload={overflowAnimating}
							overloadMessage={overflowAnimating ? 'Трансформую провал у віддачу...' : undefined}
						/>
					</div>

					<!-- Warning Rule (Equipment Feature Block style) -->
<!-- 					{#if alostasisCurrent >= 1} -->
<!-- 						<div class="tracker-alostasis-cue"> -->
<!-- &lt;!&ndash;											<span class="tracker-alostasis-cue__tag">!</span>&ndash;&gt; -->
<!-- 							<span>Кожен пункт понад максимум, або не витрачений в пілотуванні, перетворюється на мітку Віддачі</span> -->
<!-- 						</div> -->
<!-- 					{/if} -->

					<!-- Backlash Trigger (hidden while the pool is empty) -->
					{#if alostasisCurrent > 0}
						<button
							type="button"
							class="tracker-alostasis-btn tracker-alostasis-btn--convert"
							onclick={askConvertAllAlostasis}
							disabled={!alostasisCanConvert || transferring || actionPending}
						>
							КОНВЕРТУВАТИ У ВІДДАЧУ
						</button>
					{/if}

					<!-- Intake Row -->
					<div class="tracker-alostasis-input-row">
						<input
							class="tracker-alostasis-input"
							type="text"
							placeholder="Запишіть фразу, що описує провал"
							maxlength="200"
							bind:this={inputEl}
							bind:value={phraseDraft}
							disabled={transferring || actionPending}
							onkeydown={(e) => {
								if (e.key === 'Enter') askAddAlostasis();
							}}
						/>
						<button
							type="button"
							class="tracker-alostasis-btn tracker-alostasis-btn--add"
							onclick={askAddAlostasis}
							disabled={transferring || actionPending}
						>
							ДОДАТИ
						</button>
					</div>

					<!-- Registry (Collapses completely when 0 phrases) -->
					{#if alostasisPhrases.length > 0}
						<div class="tracker-alostasis-registry">
<!--							<button-->
<!--								type="button"-->
<!--								class="tracker-alostasis-registry__header"-->
<!--								aria-expanded={registryOpen}-->
<!--								onclick={() => (registryOpen = !registryOpen)}-->
<!--							>-->
<!--								<span class="tracker-alostasis-registry__title">-->
<!--									Провали <span class="tracker-alostasis-registry__count">[{alostasisPhrases.length}]</span>-->
<!--								</span>-->
<!--								{#if registryOpen}-->
<!--									<ChevronUp size={12} aria-hidden="true" />-->
<!--								{:else}-->
<!--									<ChevronDown size={12} aria-hidden="true" />-->
<!--								{/if}-->
<!--							</button>-->

<!--							{#if registryOpen}-->
<!--								<div class="tracker-alostasis-registry__body">-->
									<ul class="tracker-alostasis-registry__list">
										{#each alostasisPhrases as phrase, index}
											{@const tail = splitTail(phrase)}
											<li class="tracker-alostasis-registry__row" use:leader={phrase}>
												<span class="tracker-alostasis-registry__index">
													{String(index + 1).padStart(2, '0')}
												</span>
												<span class="tracker-alostasis-registry__phrase" title={phrase}>{tail.prefix}<span class="tracker-alostasis-registry__tail">{tail.tail}{'\u00A0'}<span class="tracker-alostasis-registry__action">
													<span class="tracker-alostasis-registry__line" aria-hidden="true"></span>
													<button
														type="button"
														class="tracker-alostasis-btn tracker-alostasis-btn--spend"
														aria-label={`Списати пункт Алостазу: ${phrase}`}
														disabled={transferring || actionPending}
														onclick={() => askSpendAlostasis(index + 1)}
													>
														СПИСАТИ
													</button>
												</span></span></span>
											</li>
										{/each}
									</ul>
<!--								</div>-->
							<!-- {/if} -->
						</div>
					{/if}
				</div>
			</article>
		</div>
	</div>
</Panel>


{#snippet StepButton({ label, direction, onClick, disabled, className }: { label: string; direction: 'decrease' | 'increase'; onClick: () => void; disabled: boolean; className?: string })}
	<button
		type="button"
		aria-label={`${direction === 'decrease' ? 'Зменшити' : 'Збільшити'}: ${label}`}
		onclick={onClick}
		disabled={disabled}
		class={['tracker-step-btn', className]}
	>
		{#if direction === 'decrease'}
			<Minus aria-hidden="true" size={13} />
		{:else}
			<Plus aria-hidden="true" size={13} />
		{/if}
	</button>
{/snippet}

{#snippet VerticalBalanceMeter({ balance }: { balance: number })}
	<div class="tracker-balance-meter-v" aria-hidden="true">
		<div class="tracker-balance-meter-v__track">
			{#each Array.from({ length: BALANCE_LIMIT }) as _, i}
				{@const threshold = BALANCE_LIMIT - i}
				{@const filled = balance > 0 && balance >= threshold}
				<span class={['tracker-balance-meter-v__segment', filled && 'tracker-balance-meter-v__segment--gold']}></span>
			{/each}
			<span class="tracker-balance-meter-v__center"></span>
			{#each Array.from({ length: BALANCE_LIMIT }) as _, i}
				{@const threshold = i + 1}
				{@const filled = balance < 0 && Math.abs(balance) >= threshold}
				<span class={['tracker-balance-meter-v__segment', filled && 'tracker-balance-meter-v__segment--rust']}></span>
			{/each}
		</div>
	</div>
{/snippet}

<style>
	.tracker-body {
		padding: var(--space-md);
	}

	.tracker-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		grid-template-rows: repeat(3, 104px) 1fr;
		gap: var(--space-sm);
	}

	.tracker-grid--characteristics {
		grid-template-areas:
			'som mob'
			'mot mob'
			'koh tsil';
	}

	.tracker-grid--state {
		grid-template-areas:
			'stk res'
			'stk res'
			'back res'
			'alo alo';
	}

	/* --- Card Chassis: 6px rounded, tone wash applied below (No 3D Shadows) --- */
	.tracker-card {
		box-sizing: border-box;
		border-radius: 6px;
		border: 1px solid var(--cav-border);
		position: relative;
		overflow: hidden;
		transition: border-color 0.15s ease;
	}

	/* Semantic Tone Chassis: Equipment Card 160° gradient wash (no 3D shadows) */
	.tracker-card--brass {
		--accent: var(--brass);
		--accent-alpha: var(--brass-alpha);
		border-color: var(--accent-alpha);
		background: linear-gradient(160deg, var(--accent-alpha) 0%, var(--bg-base-95) 45%);
	}

	.tracker-card--indigo {
		--accent: #56638a;
		--accent-alpha: rgba(86, 99, 138, 0.28);
		border-color: var(--accent-alpha);
		background: linear-gradient(160deg, var(--accent-alpha) 0%, var(--bg-base-95) 45%);
	}

	.tracker-card--teal {
		--accent: #456c73;
		--accent-alpha: rgba(69, 108, 115, 0.35);
		border-color: var(--accent-alpha);
		background: linear-gradient(160deg, var(--accent-alpha) 0%, var(--bg-base-95) 45%);
	}

	.tracker-card--armor {
		--accent: #457759;
		--accent-alpha: rgba(69, 119, 89, 0.35);
		border-color: var(--accent-alpha);
		background: linear-gradient(160deg, var(--accent-alpha) 0%, var(--bg-base-95) 45%);
	}

	.tracker-card--rust {
		--accent: #934040;
		--accent-alpha: rgba(147, 64, 64, 0.35);
		border-color: var(--accent-alpha);
		background: linear-gradient(160deg, var(--accent-alpha) 0%, var(--bg-base-95) 45%);
	}

	/* Resonance / Dissonance split: brass wash over rust hazard */
	.tracker-card--resonance {
		border-color: rgba(149, 127, 89, 0.25);
		background: linear-gradient(
			180deg,
			rgba(149, 127, 89, 0.22) 0%,
			transparent 45%,
			transparent 55%,
			rgba(147, 64, 64, 0.25) 100%
		),
		var(--bg-base-95);
	}

	.tracker-card__inner {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: 100%;
		padding: 0.65rem 0.75rem;
		background: transparent;
	}

	/* --- Header Row --- */
	.tracker-card-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		min-height: 19px;
	}

	/* --- Footer Row (overload penalty) --- */
	.tracker-card-footer {
		display: none;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		margin-top: auto;
	}

	.tracker-card-footer--visible {
		display: flex;
	}

	.tracker-card-title {
		font-family: var(--font-industrial);
		font-size: 10px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.16em;
		color: var(--foreground);
		opacity: 0.9;
	}

	.tracker-badge,
	.tracker-mod {
		font-family: var(--font-industrial);
		font-size: 10px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		padding: 1px 6px;
		border-radius: 3px;
		border: 1px solid var(--gold-35);
		background: var(--bg-base-70);
		color: var(--gold);
	}

	.tracker-mod--negative {
		border-color: oklch(0.62 0.17 42 / 0.6);
		color: var(--amber);
	}

	/* --- Precision Flat Milled Stepper Buttons --- */
	.tracker-step-btn {
		width: 1.85rem;
		height: 1.85rem;
		display: grid;
		place-items: center;
		border-radius: 3px;
		border: 1px solid var(--gold-35);
		background: transparent;
		--s: 6px;
		color: var(--gold);
		cursor: pointer;
		transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
	}

	/* Stepper buttons inherit their card's tone */
	.tracker-card--indigo .tracker-step-btn {
		border-color: #56638a55;
		color: #9faed4;
	}

	.tracker-card--teal .tracker-step-btn {
		border-color: #456c7355;
		color: #6bb5c4;
	}

	.tracker-card--armor .tracker-step-btn {
		border-color: #45775955;
		color: #7dc297;
	}

	.tracker-card--rust .tracker-step-btn {
		border-color: oklch(0.62 0.17 42 / 0.45);
		color: var(--amber);
	}

	.tracker-step-btn:hover:not(:disabled) {
		border-color: var(--gold);
		color: var(--gold);
	}

	.tracker-card--indigo .tracker-step-btn:hover:not(:disabled) {
		border-color: #56638a;
		color: #9faed4;
	}

	.tracker-card--teal .tracker-step-btn:hover:not(:disabled) {
		border-color: #456c73;
		color: #6bb5c4;
	}

	.tracker-card--armor .tracker-step-btn:hover:not(:disabled) {
		border-color: #457759;
		color: #7dc297;
	}

	.tracker-card--rust .tracker-step-btn:hover:not(:disabled) {
		border-color: var(--amber);
		color: var(--amber);
	}

	.tracker-step-btn:active:not(:disabled) {
		background: var(--cav-glow);
	}

	.tracker-step-btn:disabled {
		opacity: 0.2;
		cursor: not-allowed;
	}

	/* --- Standard Stat Values (HUD Brackets) --- */
	.tracker-normal-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		margin-top: auto;
	}

	.tracker-normal-value {
		min-width: 2rem;
		text-align: center;
		font-family: var(--font-mono);
		font-size: var(--text-2xl);
		font-weight: 700;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: var(--gold);
		text-shadow: 0 0 15px var(--gold-glow-55);
		position: relative;
	}

	/* Normal values inherit their card's tone */
	.tracker-card--indigo .tracker-normal-value {
		color: var(--cav-text);
		text-shadow: 0 0 15px rgba(84, 128, 186, 0.55);
	}

	.tracker-card--teal .tracker-normal-value {
		color: #6bb5c4;
	}

	.tracker-card--armor .tracker-normal-value {
		color: #7dc297;
	}

	.tracker-card--rust .tracker-normal-value {
		color: var(--amber);
		text-shadow: 0 0 15px rgba(227, 64, 0, 0.57);
	}

	/* Subtle HUD brackets flanking the normal number */
	.tracker-normal-value::before,
	.tracker-normal-value::after {
		display: none;
	}

	/* --- Tall Hero Cards: Avionic HUD Reticle --- */
	.tracker-card__inner--highlighted {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: 100%;
		padding: 0.75rem;
	}

	.tracker-reticle {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: auto 0;
		padding: 0.85rem 0 0.85rem 1.5rem;
		border-radius: 4px;
		position: relative;
		height: 8rem;
	}

	/* 4 Corner HUD Brackets */
	.tracker-reticle::before,
	.tracker-reticle::after {
		content: '';
		position: absolute;
		width: 8px;
		height: 8px;
		pointer-events: none;
		border-color: var(--amber);
	}
	.tracker-reticle::before {
		top: -1px;
		left: -1px;
		border-top: 2px solid;
		border-left: 2px solid;
	}
	.tracker-reticle::after {
		bottom: -1px;
		right: -1px;
		border-bottom: 2px solid;
		border-right: 2px solid;
	}

	.tracker-card--brass .tracker-reticle::before,
	.tracker-card--brass .tracker-reticle::after {
		border-color: var(--gold);
	}

	.tracker-card--teal .tracker-reticle::before,
	.tracker-card--teal .tracker-reticle::after {
		border-color: #6bb5c4;
	}

	.tracker-card--armor .tracker-reticle::before,
	.tracker-card--armor .tracker-reticle::after {
		border-color: #7dc297;
	}

	.tracker-reticle__ticks {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: 68px;
		position: absolute;
		left: 4px;
		top: 65%;
		transform: translateY(-50%);
	}
	.tracker-reticle__ticks span {
		display: block;
		width: 4px;
		height: 1px;
		background: var(--rust-50);
	}

	.tracker-card--brass .tracker-reticle__ticks span {
		background: var(--gold-72-50);
	}

	.tracker-card--teal .tracker-reticle__ticks span {
		background: #456c7380;
	}

	.tracker-card--armor .tracker-reticle__ticks span {
		background: #45775980;
	}

	.tracker-reticle__center {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 3px;
		margin-left: 12px;
	}

	.tracker-highlighted-value {
		font-family: var(--font-mono);
		font-size: var(--text-4xl);
		font-weight: 700;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: var(--amber);
		text-shadow: 0 0 20px rgba(227, 43, 0, 0.65);
	}

	.tracker-card--brass .tracker-highlighted-value {
		color: var(--gold);
		text-shadow: 0 0 20px rgba(210, 162, 73, 0.43);
	}

	.tracker-card--teal .tracker-highlighted-value {
		color: #6bb5c4;
		text-shadow: 0 0 14px rgba(69, 108, 115, 0.5);
	}

	.tracker-card--armor .tracker-highlighted-value {
		color: #7dc297;
		text-shadow: 0 0 14px rgba(69, 119, 89, 0.5);
	}



	.tracker-reticle__actions {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	/* --- Hero Resonance Ladder --- */
	.tracker-card__inner--resonance {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: 100%;
		padding: 0.75rem;
	}

	.tracker-resonance-body {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		height: 100%;
		gap: 6px;
	}

	.tracker-balance-block {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		width: 100%;
	}

	.tracker-balance-label {
		font-family: var(--font-industrial);
		font-size: 10px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.16em;
		color: var(--brown-2);
	}

	/* .tracker-balance-label--gold { color: var(--gold); } */

	.tracker-card-title {
		color: var(--brown-2);
	}

	.tracker-balance-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		padding: 0 0.15rem;
	}

	.tracker-balance-value {
		font-family: var(--font-mono);
		font-size: var(--text-2xl);
		font-weight: 700;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.tracker-balance-value--gold {
		color: var(--gold);
		text-shadow: 0 0 20px rgba(0, 0, 0, 0.9);
	}
	.tracker-balance-value--rust {
		color: var(--amber);
		text-shadow: 0 0 20px rgba(0, 0, 0, 0.9);
	}

	/* Dissonance steppers use the amber hazard tone */
	.tracker-step-btn.tracker-step-btn--dissonance:hover:not(:disabled) {
		border-color: var(--amber);
		color: var(--amber);
	}

	.tracker-step-btn.tracker-step-btn--dissonance {
		border-color: oklch(0.62 0.17 42 / 0.45);
		color: var(--amber);
	}

	.tracker-card--resonance .tracker-step-btn {
		background: var(--bg-base-70);
	}

	/* Dominant Ladder Track */
	.tracker-balance-meter-v {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex: 1;
		width: 100%;
	}

	.tracker-balance-meter-v__track {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		width: 36px;
	}

	.tracker-balance-meter-v__segment {
		height: 14px;
		width: 100%;
		border-radius: 1px;
		border: 1px solid var(--gold-15);
		background: var(--bg-base-70);
		transition: all 0.2s ease;
	}

	.tracker-balance-meter-v__segment--gold {
		border-color: var(--gold);
		background: var(--brown-12);
		box-shadow: 0 0 10px var(--gold-bloom-60);
	}

	.tracker-balance-meter-v__segment--rust {
		border-color: var(--amber);
		background: var(--choco-12);
		box-shadow: 0 0 10px var(--rust-bloom-65);
	}

	.tracker-balance-meter-v__center {
		height: 2px;
		width: 130%;
		background: oklch(0.92 0.02 85 / 0.95);
		box-shadow: 0 0 8px oklch(0.92 0.02 85 / 0.75);
		border-radius: 1px;
		margin: 2px 0;
	}

	/* --- Alostasis: Twilight Indigo Chassis (Equipment Parallel) --- */
	.tracker-card--alostasis {
		grid-area: alo;
		/*min-height: auto;*/
		/*min-height: 100.2%;*/
		min-height: 100.4%;
		--alo-accent: #56638a;
		--alo-accent-dim: rgba(86, 99, 138, 0.28);
		border: 1px solid var(--alo-accent-dim);
		background: linear-gradient(160deg, var(--alo-accent-dim) 0%, var(--bg-base-95) 45%);
	}

	.tracker-card__inner--alostasis {
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 0.65rem 0.75rem;
		gap: var(--space-sm);
	}

	/* SlotBar styling harmonization */
	.tracker-alostasis-bar-wrap {
		position: relative;
		width: 100%;
		min-width: 0;
		/* Value readout matches the card's foreground text */
		--slot-bar-value-color: var(--foreground);
	}

	/*:global(.tracker-card--alostasis .slot-bar__header) {*/
	/*	font-family: var(--font-mono) !important;*/
	/*}*/

	/*:global(.tracker-card--alostasis .slot-bar__label) {*/
	/*	font-size: 9px !important;*/
	/*	font-weight: 700 !important;*/
	/*	text-transform: uppercase !important;*/
	/*	letter-spacing: 0.12em !important;*/
	/*	color: var(--alo-accent) !important;*/
	/*}*/

	/*:global(.tracker-card--alostasis .slot-bar__value) {*/
	/*	font-family: var(--font-mono) !important;*/
	/*	font-size: 9px !important;*/
	/*	font-weight: 700 !important;*/
	/*	letter-spacing: 0.08em !important;*/
	/*	padding: 1px 6px !important;*/
	/*	border-radius: 3px !important;*/
	/*	border: 1px solid var(--alo-accent-dim) !important;*/
	/*	background: var(--bg-base-70) !important;*/
	/*	color: var(--foreground) !important;*/
	/*}*/

	/* Equipment Feature Rule style for overflow warning */
	.tracker-alostasis-cue {
		margin: var(--space-xs) 0 0;
		font-family: var(--font-mono);
		font-size: 9px;
		font-weight: 600;
		line-height: 1.35;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--amber);
		display: flex;
		align-items: center;
		gap: 6px;
		/*padding: 4px 6px;*/
		padding: 4px 10px;
		border-left: 2px solid var(--amber);
		background: oklch(0.62 0.17 42 / 0.12);
		border-radius: 0 3px 3px 0;
	}

	.tracker-alostasis-cue__tag {
		font-weight: 900;
	}

	/* Intake Row */
	.tracker-alostasis-input-row {
		display: flex;
		gap: 6px;
		width: 100%;
	}

	.tracker-alostasis-input {
		flex: 1;
		min-width: 0;
		height: 1.85rem;
		padding: 0 0.65rem;
		border: 1px solid var(--alo-accent-dim);
		border-radius: 4px;
		/*background: var(--bg-base-70);*/
		background: var(--black-35);
		color: var(--foreground);
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: 0.02em;
		transition: border-color 0.15s ease;
	}

	.tracker-alostasis-input::placeholder {
		color: var(--cav-text-muted);
		font-size: 9px;
		letter-spacing: 0.06em;
		/*text-transform: uppercase;*/
	}

	.tracker-alostasis-input:focus {
		outline: none;
		border-color: var(--alo-accent);
	}

	.tracker-alostasis-input:disabled {
		opacity: 0.4;
	}

	/* Equipment-style Buttons */
	.tracker-alostasis-btn {
		height: 1.85rem;
		padding: 0;
		/* min-width: 66px; */
		min-width: 62px;
		border: 1px solid var(--alo-accent-dim);
		border-radius: 4px;
		background: var(--bg-base-70);
		color: var(--muted-foreground);
		font-family: var(--font-mono);
		font-size: 9px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		cursor: pointer;
		/* transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease; */
		transition: border-color 0.1s ease-out, background 0.1s ease-out, color 0.1s ease-out;
		white-space: nowrap;
	}

	.tracker-alostasis-btn:hover:not(:disabled) {
		border-color: var(--alo-accent);
		color: var(--foreground);
		background: var(--alo-accent-dim);
	}

	.tracker-alostasis-btn:disabled {
		opacity: 0.25;
		cursor: not-allowed;
	}

	/* Add button: roll-field__roll-btn--reroll treatment (color / background / border) */
	.tracker-alostasis-btn--add {
		flex-shrink: 0;
		color: var(--brown-2);
		border: 1px solid var(--color-12);
		background:
			linear-gradient(to bottom right var(--gradient-space), rgba(83, 105, 118, 0.35), rgba(41, 46, 73, 0.35)),
			var(--bg-base);
	}

	.tracker-alostasis-btn--add:hover:not(:disabled) {
		/* border-color: var(--sand-10); */
		border-color: var(--reroll-hover-border);
		color: var(--brown-2);
		background:
			linear-gradient(to bottom right var(--gradient-space), rgba(83, 105, 118, 0.45), rgba(41, 46, 73, 0.45)),
			var(--bg-base);
	}

	.tracker-alostasis-btn--convert {
		width: 100%;
		/* border-color: oklch(0.62 0.17 42 / 0.4); */
		/* color: var(--amber); */
		border-color: rgba(215, 90, 33, 0.24);
		color: rgba(255, 134, 66, 0.78);
		background: rgba(255, 134, 66, 0.12);
	}

	.tracker-alostasis-btn--convert:hover:not(:disabled) {
		border-color: var(--rust);
		color: var(--choco-3);
		background: oklch(0.62 0.17 42 / 0.22);
	}

	/* Registry & Dotted Specs Rows */
	.tracker-alostasis-registry {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.tracker-alostasis-registry__header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		padding: 2px 0 4px;
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--alo-accent-dim);
		cursor: pointer;
		color: var(--muted-foreground);
		font-family: var(--font-mono);
		font-size: 9px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		transition: color 0.15s ease;
	}

	.tracker-alostasis-registry__header:hover {
		color: var(--alo-accent);
	}

	.tracker-alostasis-registry__count {
		opacity: 0.7;
	}

	.tracker-alostasis-registry__body {
		padding-top: 2px;
	}

	.tracker-alostasis-registry__list {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.tracker-alostasis-registry__row {
		position: relative;
		display: block;
		width: calc(100% - 1rem);
		margin-left: 1rem;
		min-width: 0;
		padding: 2px 0;
		/* Matches the action height so the glued tail sits in one line box. */
		line-height: 1.35rem;
	}

	.tracker-alostasis-registry__index {
		position: absolute;
		left: -1rem;
		top: 0.25rem;
		font-family: var(--font-mono);
		font-size: 9px;
		font-weight: 600;
		color: var(--muted-foreground);
		opacity: 0.65;
	}

	.tracker-alostasis-registry__phrase {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.02em;
		color: var(--foreground);
		white-space: normal;
		overflow-wrap: anywhere;
	}

	/* The tail is glued to the action inside a nowrap wrapper: the tail word
	   wraps down together with dots and button when it cannot stay on its
	   line. Width is measured and applied per row by the `leader` action. */
	.tracker-alostasis-registry__tail {
		white-space: nowrap;
	}

	.tracker-alostasis-registry__action {
		display: inline-flex;
		vertical-align: bottom;
		align-items: baseline;
		gap: 8px;
		height: 1.35rem;
	}

	.tracker-alostasis-registry__line {
		flex: 1 1 auto;
		min-width: 16px;
		border-bottom: 1px dotted var(--alo-accent-dim);
		height: 1px;
	}

	.tracker-alostasis-btn--spend {
		flex-shrink: 0;
		height: 1.35rem;
		/* padding: 0 0.45rem; */
		line-height: 1;
		/* font-size: 8px; */
		/* letter-spacing: 0.08em; */
		font-size: 9px;
		border-radius: 3px;
	}

	/* Grid Areas */
	.tracker-card--somatics { grid-area: som; }
	.tracker-card--motorics { grid-area: mot; }
	.tracker-card--cognition { grid-area: koh; }
	.tracker-card--integrity { grid-area: tsil; }
	.tracker-card--mobility { grid-area: mob; }
	.tracker-card--stability { grid-area: stk; }
	.tracker-card--feedback { grid-area: back; }
	.tracker-card--resonance { grid-area: res; }

	.tracker-card-title {
		color: var(--foreground);
	}
</style>
