<script lang="ts">
	import type { Source } from '@cavalry-gen/shared-types';
	import { SOURCE } from '@cavalry-gen/shared-types';
	import { Dices } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { tick } from 'svelte';
	import { diceOverlay } from '$lib/stores/diceOverlay.svelte.js';
	import { rollMode } from '$lib/stores/rollMode.svelte.js';
	import { computeStatBonus } from '$lib/utils/dice.js';
	import ModeToggle from './ModeToggle.svelte';
	import RollControls from './RollControls.svelte';

	type DiceType = 'd6' | '2d6' | '3d6' | 'd66' | 'd20' | 'd3';

	type Props = {
		label: string;
		value: number | number[] | null;
		onRoll: () => void;
		onOverride: (val: number | number[]) => void;
		diceType?: DiceType;
		onRollingChange?: (rolling: boolean) => void;
		onDismiss?: () => void;
		disabled?: boolean;
		mode?: Source;
		onModeChange?: (mode: Source) => void;
		physicalPlaceholder?: string;
		borderless?: boolean;
		pick?: Snippet;
		input?: Snippet;
		children?: Snippet;
	};

	let {
		label,
		value,
		onRoll,
		onOverride,
		diceType,
		onRollingChange,
		onDismiss,
		disabled = false,
		mode = SOURCE.ROLL,
		onModeChange,
		physicalPlaceholder = '',
		borderless = false,
		pick,
		input,
		children,
	}: Props = $props();

	const GLOW_THRESHOLD = 4;
	const POP_IN_MS = 400;

	const MAX_SIDES = {
		d3: 3,
		d20: 20,
		default: 6,
	} as const;

	let overrideText = $state('');
	let localRolling = $state(false);
	let showPopIn = $state(false);
	let d66PhysicalInput = $state('');

	const isD66PhysicalValid = $derived(() => {
		const num = Number(d66PhysicalInput);
		return !Number.isNaN(num) && num >= 11 && num <= 66;
	});

	const handleD66PhysicalConfirm = () => {
		const num = Number(d66PhysicalInput);
		if (!Number.isNaN(num)) onOverride(num);
	};

	const displayRolls = $derived(
		(diceType === 'd6' || diceType === 'd3' || diceType === 'd20') && typeof value === 'number'
			? [value]
			: Array.isArray(value)
				? value
				: []
	);

	// svelte-ignore state_referenced_locally
	const physicalSlots = diceType === '3d6' ? 3 : diceType === '2d6' ? 2 : 1;

	let physicalValues = $state<(number | null)[]>(Array.from({ length: physicalSlots }, () => null));

	$effect(() => {
		if (Array.isArray(value) && value.length === physicalSlots) {
			physicalValues = value.map((v) => (typeof v === 'number' ? v : null));
		} else if (
			(diceType === 'd6' || diceType === 'd3' || diceType === 'd20') &&
			typeof value === 'number'
		) {
			physicalValues = [value];
		}
	});

	const getBonusText = (val: number | null): string | null => {
		if (diceType !== '3d6' || val === null) return null;
		if (val === 6) return '+2';
		if (val >= GLOW_THRESHOLD) return '+1';
		return null;
	};

	const isGlow = (val: number | null): boolean => {
		if (val === null) return false;
		if (diceType === '3d6') return val >= GLOW_THRESHOLD;
		return false;
	};

	const maxSide = (): number => {
		if (diceType === 'd3') return MAX_SIDES.d3;
		if (diceType === 'd20') return MAX_SIDES.d20;
		return MAX_SIDES.default;
	};

	const sanitizeDieInput = (index: number, raw: string): string => {
		if (diceType === 'd20') {
			const digits = raw.replace(/[^0-9]/g, '').slice(0, 2);
			const num = Number(digits);
			if (digits && (num < 1 || num > 20)) {
				physicalValues[index] = null;
				return '';
			}
			physicalValues[index] = digits ? num : null;
			return digits;
		}

		const digit = raw.replace(/[^0-9]/g, '').slice(0, 1);
		const num = Number(digit);
		const limit = maxSide();
		if (digit && (num < 1 || num > limit)) {
			physicalValues[index] = null;
			return '';
		}
		physicalValues[index] = digit ? num : null;
		return digit;
	};

	const getPhysicalTotal = (): number => {
		const rolls = physicalValues.filter((v): v is number => v !== null);
		return computeStatBonus(rolls);
	};

	const getDigitalTotal = (rolls: number[]): number => computeStatBonus(rolls);

	const handlePhysicalKeydown = (e: KeyboardEvent) => {
		if (diceType === 'd20') {
			if (
				e.key.length === 1 &&
				!/^[0-9]$/.test(e.key) &&
				!['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)
			) {
				e.preventDefault();
			}
			return;
		}

		const limit = maxSide();
		const pattern = new RegExp(`^[1-${limit}]$`);
		if (
			e.key.length === 1 &&
			!pattern.test(e.key) &&
			!['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)
		) {
			e.preventDefault();
		}
	};

	const maybeCommitPhysical = () => {
		if (physicalValues.every((v) => v !== null)) {
			if (
				(diceType === 'd6' || diceType === 'd3' || diceType === 'd20') &&
				physicalValues.length === 1
			) {
				onOverride(physicalValues[0] as number);
			} else {
				onOverride([...physicalValues] as number[]);
			}
		}
	};

	const buildDiceConfigs = (
		val: number | number[] | null,
		type: NonNullable<DiceType>
	): { sides: 6 | 20 | 3 | 66; target: number }[] => {
		if (val === null) return [];

		switch (type) {
			case 'd6':
				return typeof val === 'number' ? [{ sides: 6, target: val }] : [];
			case '2d6':
				return Array.isArray(val) && val.length === 2
					? val.map((v) => ({ sides: 6 as const, target: v }))
					: [];
			case '3d6':
				return Array.isArray(val) && val.length === 3
					? val.map((v) => ({ sides: 6 as const, target: v }))
					: [];
			case 'd66':
				if (
					Array.isArray(val) &&
					val.length === 2 &&
					typeof val[0] === 'number' &&
					typeof val[1] === 'number'
				) {
					return [{ sides: 66, target: val[0] * 10 + val[1] }];
				}
				if (typeof val === 'number' && val >= 11 && val <= 66) {
					return [{ sides: 66, target: val }];
				}
				return [];
			case 'd20':
				return typeof val === 'number' ? [{ sides: 20, target: val }] : [];
			case 'd3':
				return typeof val === 'number' ? [{ sides: 3, target: val }] : [];
			default:
				return [];
		}
	};

	const handleRoll = async () => {
		if (!diceType || rollMode.mode !== 'digital') {
			onRoll();
			return;
		}

		localRolling = true;
		onRollingChange?.(true);
		onRoll();
		await tick();

		const configs = buildDiceConfigs(value, diceType);
		if (configs.length > 0) {
			diceOverlay.play({
				dice: configs,
				parallel: diceType === 'd66',
				onComplete: () => {
					localRolling = false;
					onRollingChange?.(false);
				},
				onDismiss: () => {
					showPopIn = true;
					onDismiss?.();
					setTimeout(() => {
						showPopIn = false;
					}, POP_IN_MS);
				},
			});
		} else {
			localRolling = false;
			onRollingChange?.(false);
		}
	};

	const commitOverride = () => {
		const trimmed = overrideText.trim();
		if (!trimmed) return;
		if (trimmed.includes(',')) {
			const parts = trimmed
				.split(',')
				.map((s) => Number(s.trim()))
				.filter((n) => !Number.isNaN(n));
			if (parts.length > 0) onOverride(parts);
		} else {
			const num = Number(trimmed);
			if (!Number.isNaN(num)) onOverride(num);
		}
	};

	const handleKeydown = (e: KeyboardEvent) => {
		if (e.key === 'Enter') {
			commitOverride();
		}
	};
</script>

<div class={['roll-field', !borderless && 'grain', borderless && 'roll-field--borderless']}>
	<div class="roll-field__header">
		<span class="roll-field__label">{label}</span>
		{#if onModeChange}
			<ModeToggle
				pressed={mode === SOURCE.PICK}
				label="Обрати вручну"
				onToggle={() => onModeChange(mode === SOURCE.ROLL ? SOURCE.PICK : SOURCE.ROLL)}
			/>
		{/if}
	</div>

	<div
		class={[
			'roll-field__controls',
			mode === SOURCE.PICK && 'roll-field__controls--pick',
			diceType === 'd66' && 'roll-field__controls--d66',
		]}
	>
		<div class="roll-field__mode-area">
			<div class={['roll-field__roll-mode', mode === SOURCE.PICK && 'roll-field__roll-mode--hidden']}>
				{#if diceType && diceType !== 'd66'}
					<div class="roll-field__die-row">
						{#each Array.from({ length: physicalSlots }) as _, i}
							{@const displayValue = rollMode.mode === 'digital'
								? (localRolling ? null : displayRolls[i])
								: physicalValues[i]}
							<div class="roll-field__die-wrap">
								{#if rollMode.mode === 'digital'}
									{#if diceType === '3d6' && !localRolling && displayRolls[i] !== undefined && getBonusText(displayRolls[i])}
										<span class="roll-field__die-bonus">{getBonusText(displayRolls[i])}</span>
									{/if}
									<span
										class={['roll-field__die-block', !localRolling && displayRolls[i] !== undefined && isGlow(displayRolls[i]) && 'roll-field__die-block--glow', (displayValue ?? null) === null && 'roll-field__die-block--empty', showPopIn && 'roll-field__die-block--pop-in']}
									>
										{displayValue ?? ''}
									</span>
								{:else}
									{#if diceType === '3d6' && getBonusText(displayValue)}
										<span class="roll-field__die-bonus">{getBonusText(displayValue)}</span>
									{/if}
									<input
										type="text"
										inputmode="numeric"
										class={[
											'roll-field__die-input',
											diceType === 'd20' && 'roll-field__die-input--wide',
											isGlow(displayValue) && 'roll-field__die-input--glow',
										]}
										value={displayValue ?? ''}
										oninput={(e) => {
											const valid = sanitizeDieInput(i, e.currentTarget.value);
											e.currentTarget.value = valid;
											maybeCommitPhysical();
										}}
										onkeydown={handlePhysicalKeydown}
										maxlength={diceType === 'd20' ? 2 : 1}
										{disabled}
									/>
								{/if}
							</div>
						{/each}
				</div>
			{/if}
		</div>
		<div class={['roll-field__pick-mode', mode === SOURCE.ROLL && 'roll-field__pick-mode--hidden']}>
			{@render pick?.()}
		</div>
	</div>

		<div class={['roll-field__action-area', mode === SOURCE.PICK && 'roll-field__action-area--hidden']}>
			{#if rollMode.mode === 'digital'}
				{#if diceType === 'd66'}
					<RollControls
						mode={SOURCE.ROLL}
						value={typeof value === 'number' ? value : null}
						{disabled}
						isDigital={true}
						onRoll={handleRoll}
						stickyDie
					/>
				{:else}
					<button
						type="button"
						class={['roll-field__roll-btn', value !== null && 'roll-field__roll-btn--reroll']}
						onclick={handleRoll}
						disabled={localRolling || disabled}
					>
						<span class="roll-field__btn-content"><Dices size={16} strokeWidth={2} /> {value !== null ? 'Перекинути' : 'Кинути'}</span>
					</button>
				{/if}
			{:else}
				{#if diceType && diceType !== 'd66'}
					<span class="roll-field__physical-hint">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
							<path d="m15 18-6-6 6-6" />
						</svg>
						Введіть {diceType === 'd6' || diceType === 'd3' || diceType === 'd20' ? ' кидок' : 'кидки'}
					</span>
				{:else if diceType === 'd66'}
					<RollControls
						mode={SOURCE.ROLL}
						value={typeof value === 'number' ? value : null}
						{disabled}
						physicalInput={d66PhysicalInput}
						isPhysicalValid={isD66PhysicalValid()}
						{physicalPlaceholder}
						isDigital={false}
						onRoll={() => {}}
						onPhysicalInput={(v) => (d66PhysicalInput = v)}
						onPhysicalConfirm={handleD66PhysicalConfirm}
					/>
				{:else}
					<div class="roll-field__input-container">
						<input
							type="text"
							class="roll-field__override-input"
							placeholder="Сума кидка"
							bind:value={overrideText}
							onkeydown={handleKeydown}
							{disabled}
						/>
						<button type="button" class="roll-field__roll-btn" onclick={commitOverride} {disabled}>OK</button>
					</div>
				{/if}
			{/if}
		</div>

		<div
			class={['roll-field__hex-sum', (value === null || localRolling) && 'roll-field__hex-sum--empty', mode === SOURCE.PICK && 'roll-field__hex-sum--hidden']}
		>
			{#if localRolling}
				—
			{:else if diceType === 'd66'}
				{typeof value === 'number' ? value : 0}
			{:else if diceType === '3d6'}
				{rollMode.mode === 'digital'
					? (Array.isArray(value) ? getDigitalTotal(value) : 0)
					: getPhysicalTotal()}
			{:else if diceType === '2d6'}
				{rollMode.mode === 'digital'
					? (Array.isArray(value) ? value.reduce((a: number, b: number) => a + b, 0) : 0)
					: physicalValues.reduce((a: number, b) => a + (b ?? 0), 0)}
			{:else if diceType === 'd6' || diceType === 'd3' || diceType === 'd20'}
				{rollMode.mode === 'digital'
					? (typeof value === 'number' ? value : 0)
					: (physicalValues[0] ?? 0)}
			{:else if Array.isArray(value) && value !== null}
				{value.reduce((a, b) => a + b, 0)}
			{:else if value !== null}
				{value}
			{:else}
				0
			{/if}
		</div>
	</div>
	{#if input}
		<div class={['roll-field__pick-mode-input', mode === SOURCE.ROLL && 'roll-field__pick-mode-input--hidden']}>
			{@render input()}
		</div>
	{/if}
	{@render children?.()}
</div>

<style>
	.roll-field {
		display: flex;
		flex-direction: column;
		position: relative;
		gap: var(--space-md);
		padding: var(--space-md);
		border: 1px solid var(--border);
		border-radius: 6px;
		/*background: var(--card);*/
		background: var(--bg-base-80);
	}

	.roll-field--borderless {
		padding: 0;
		border: none;
		background: transparent;
		max-width: calc(100% - var(--space-md));
	}

	.roll-field.grain::before {
		z-index: 40;
	}

	.roll-field__header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-sm);
		flex-wrap: wrap;
	}

	.roll-field__label {
		font-weight: 800;
		font-size: var(--font-size-1);
		font-family: var(--font-sans);
		color: var(--foreground);
	}

	.roll-field__hex-sum {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 2.625rem;
		clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
		background: linear-gradient(to bottom, var(--gold-35), var(--gold-15));
		font-family: var(--font-mono);
		font-size: var(--text-lg);
		font-weight: 700;
		color: var(--gold);
		flex-shrink: 0;
	}

	.roll-field__hex-sum--empty {
		background: linear-gradient(to bottom, var(--secondary), var(--card));
		color: var(--muted-foreground);
		/*font-size: var(--text-sm);*/
	}

	.roll-field__controls {
		display: grid;
		/*grid-template-columns: minmax(0, 1fr) auto auto;*/
		grid-template-columns: min-content minmax(0, 1fr) auto;
		grid-template-rows: 2.625rem;
		align-items: center;
		gap: var(--space-sm);
	}

	.roll-field__controls--d66 {
		grid-template-columns: minmax(0, 1fr) auto;
	}

	.roll-field__controls--d66:not(.roll-field__controls--pick) .roll-field__mode-area {
		display: none;
	}

	.roll-field__controls--pick .roll-field__mode-area {
		grid-column: 1 / -1;
	}

	.roll-field__controls--pick .roll-field__action-area,
	.roll-field__controls--pick .roll-field__hex-sum {
		display: none;
	}

	.roll-field__mode-area {
		display: grid;
		grid-template: 1fr / 1fr;
		position: relative;
		height: 2.625rem;
		align-items: center;
	}

	.roll-field__roll-mode,
	.roll-field__pick-mode {
		grid-area: 1 / 1;
		display: flex;
		align-items: center;
		height: 100%;
		/*transition: opacity 0.2s ease;*/
	}

	.roll-field__roll-mode--hidden,
	.roll-field__pick-mode--hidden,
	.roll-field__pick-mode-input--hidden {
		height: 0;
		opacity: 0;
		pointer-events: none;
		position: absolute;
	}

	.roll-field__action-area {
		max-width: 500px;
		overflow: hidden;
		transition: max-width 0.2s ease, opacity 0.2s ease;
	}

	.roll-field__action-area--hidden {
		max-width: 0;
		opacity: 0;
		pointer-events: none;
	}

	.roll-field__hex-sum {
		max-width: 3rem;
		overflow: hidden;
		transition: max-width 0.2s ease, opacity 0.2s ease;
	}

	.roll-field__hex-sum--hidden {
		max-width: 0;
		opacity: 0;
		pointer-events: none;
	}

	/*.roll-field__controls--centered {
	/*	justify-items: center;*/
	/*}*/

	.roll-field__roll-btn {
		position: relative;
		overflow: hidden;
		background: var(--bg-base);
		/*color: var(--primary-foreground);*/
		color: var(--brown-2);
		border: 1px solid var(--gold-dim);
		border-radius: 4px;
		cursor: pointer;
		font-size: 0.6875rem;
		font-family: var(--font-mono);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		display: flex;
		justify-content: center;
		width: 7.125rem;
		height: 2.25rem;
		align-items: center;
		/*box-shadow: 0 0 12px var(--warm-35), inset 0 0 8px var(--warm-20);*/
		/*animation: pulse-glow 3s ease-in-out infinite;*/
	}

	.roll-field__roll-btn::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--gradient-gold);
		opacity: 0.35;
		z-index: 0;
		transition: filter 0.2s ease;
	}

	.roll-field__roll-btn:hover:not(:disabled)::after {
		filter: brightness(1.2);
	}

	.roll-field__roll-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
		animation: none;
	}

	.roll-field__roll-btn:disabled::after {
		filter: none;
	}

	.roll-field__roll-btn--reroll {
		border: 1px solid var(--color-12);
		/*color: var(--muted-foreground);*/
		/*box-shadow: none;*/
		animation: none;
	}

	.roll-field__roll-btn--reroll::after {
		background: var(--gradient-23);
	}

	.roll-field__roll-btn--reroll:hover:not(:disabled) {
		border-color: var(--reroll-hover-border);
	}

	.roll-field__roll-btn--reroll:hover:not(:disabled)::after {
		filter: hue-rotate(170deg);
	}

	.roll-field__btn-content {
		position: relative;
		z-index: 1;
		display: flex;
		gap: var(--space-sm);
		align-items: center;
		justify-content: center;
	}

	.roll-field__physical-hint {
		font-size: var(--text-sm);
		font-family: var(--font-mono);
		color: var(--muted-foreground);
		/*text-align: center;*/
		display: inline-flex;
		gap: var(--space-xs);
		align-items: center;
		/*text-wrap: balance;*/
	}

	.roll-field__input-container {
		display: flex;

		& .roll-field__roll-btn {
			border-radius: 0 6px 6px 0;
			background: var(--bg-panel);
			color: var(--accent-foreground);
			border: 1px solid var(--border);
			border-left-color: transparent;
		}
	}

	.roll-field__override-input {
		padding: var(--space-xs) var(--space-sm);
		border: 1px solid var(--border);
		border-radius: 6px 0 0 6px;
		font-size: var(--text-sm);
		width: 8.5rem;
		font-family: var(--font-mono);
		background: var(--secondary);
		color: var(--foreground);
		caret-color: var(--gold-dim);
		outline: none;
		transition: border-color 0.15s ease;
	}

	.roll-field__override-input:focus {
		border-color: var(--gold);
	}

	.roll-field__die-row {
		display: flex;
		gap: var(--space-xs);
		align-items: flex-start;
	}

	.roll-field__die-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		position: relative;
	}

	.roll-field__die-bonus {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--gold);
		line-height: 1;
		position: absolute;
		top: -1rem;
		left: 25%;
	}

	.roll-field__die-input {
		width: 2.25rem;
		height: 2.25rem;
		border: 1px solid var(--border);
		border-radius: 2px;
		font-weight: 700;
		font-size: var(--text-base);
		font-family: var(--font-mono);
		background: var(--card);
		color: var(--foreground);
		caret-color: var(--gold-dim);
		text-align: center;
		transition: box-shadow 0.2s ease, border-color 0.2s ease;
		outline: none;
		padding: 0;
	}

	.roll-field__die-input:focus {
		border-color: var(--gold);
	}

	.roll-field__die-input--glow {
		box-shadow: 0 0 10px var(--gold-40);
		border-color: var(--gold);
		color: var(--gold);
	}

	/*.roll-field__die-input--wide {*/
	/*	width: 3.25rem;*/
	/*}*/

	.roll-field__die-block {
		width: 2.25rem;
		height: 2.25rem;
		border: 1px solid var(--border);
		border-radius: 2px;
		font-weight: 700;
		font-size: var(--text-base);
		font-family: var(--font-mono);
		background: var(--card);
		color: var(--foreground);
		text-align: center;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: box-shadow 0.2s ease, border-color 0.2s ease, color 0.2s ease;
	}

	.roll-field__die-block--empty {
		background: var(--secondary);
		border-style: dashed;
		opacity: 0.4;
	}

	.roll-field__die-block--glow {
		box-shadow: 0 0 10px var(--gold-40);
		border-color: var(--gold);
		color: var(--gold);
	}
</style>