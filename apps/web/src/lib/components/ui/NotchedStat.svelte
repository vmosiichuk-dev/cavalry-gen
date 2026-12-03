<script lang="ts">
	type Tone = 'gold' | 'rust';
	type Size = 'sm' | 'md';

	type Props = {
		label?: string;
		value: string | number;
		tone?: Tone;
		size?: Size;
		grained?: boolean;
	};

	let { label, value, tone = 'gold', size = 'md', grained = true }: Props = $props();
</script>

<div class={['notched-stat', `notched-stat--${tone}`, size === 'sm' && 'notched-stat--sm']}>
	<span class={['notched-stat__wrap', grained && 'grain']}>
		<span class="notched-stat__inner">
			{#if label}
				<span class="notched-stat__label">{label}</span>
			{/if}
			<span class="notched-stat__value">{value}</span>
		</span>
	</span>
</div>

<style>
	.notched-stat {
		--notch-bg: var(--gold-dim);
		--notch-value: var(--gold);
		--notch-value-gradient: linear-gradient(
			180deg,
			var(--gold-light) 0%,
			var(--gold-70) 45%,
			var(--gold-dark) 100%
		);
		--notch-value-shadow: 0 0 18px var(--gold-glow-55);
		display: inline-flex;
	}

	.notched-stat--rust {
		--notch-bg: oklch(0.62 0.17 42 / 0.7);
		--notch-value: var(--rust);
		--notch-value-gradient: linear-gradient(
			180deg,
			var(--rust-light) 0%,
			var(--rust) 45%,
			oklch(0.48 0.14 42) 100%
		);
		--notch-value-shadow: 0 0 18px var(--rust-50);
	}

	.notched-stat__wrap {
		display: inline-flex;
		padding: 1px;
		background: var(--notch-bg);
		clip-path: polygon(
			0 0,
			calc(100% - 14px) 0,
			100% 14px,
			100% 100%,
			14px 100%,
			0 calc(100% - 14px)
		);
		position: relative;
		overflow: hidden;
	}

	.notched-stat__wrap.grain::before {
		z-index: 1;
	}

	.notched-stat__inner {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.125rem;
		background: var(--bg-umber);
		padding: 0.625rem 1rem;
		min-width: 4rem;
		clip-path: polygon(
			0 0,
			calc(100% - 14px) 0,
			100% 14px,
			100% 100%,
			14px 100%,
			0 calc(100% - 14px)
		);
		position: relative;
		z-index: 2;
	}

	.notched-stat--sm .notched-stat__inner {
		padding: 0.375rem 0.75rem;
		min-width: 3rem;
	}

	.notched-stat__label {
		font-family: var(--font-mono);
		font-size: 9px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--gold-dim);
	}

	.notched-stat__value {
		font-family: var(--font-sans);
		font-size: var(--text-2xl);
		font-weight: 900;
		line-height: 1;
		background: var(--notch-value-gradient);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		text-shadow: var(--notch-value-shadow);
	}

	.notched-stat--sm .notched-stat__value {
		font-size: var(--text-xl);
	}
</style>
