<script lang="ts">
	type Size = 'sm' | 'md';

	type Props = {
		label: string;
		value: string | number;
		size?: Size;
	};

	let { label, value, size = 'md' }: Props = $props();
</script>

<div class={['hex-stat', size === 'sm' && 'hex-stat--sm']}>
	<div class="hex-stat__bg">
		<div class="hex-stat__inner">
			<span class="hex-stat__label">{label}</span>
			<span class="hex-stat__value">{value}</span>
		</div>
	</div>
</div>

<style>
	.hex-stat {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-xs);
	}

	.hex-stat__bg {
		width: 5.5rem;
		height: 6rem;
		clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
		background: var(--gold-35);
		padding: 1px;
		display: flex;
	}

	.hex-stat--sm .hex-stat__bg {
		width: 4.5rem;
		height: 5rem;
	}

	.hex-stat__inner {
		flex: 1;
		clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
		background: linear-gradient(to bottom, var(--secondary), var(--card));
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.hex-stat__label {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.22em;
		color: var(--gold-dim);
	}

	.hex-stat__value {
		font-family: var(--font-sans);
		font-size: var(--text-2xl);
		font-weight: 900;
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
		text-shadow: 0 0 18px var(--gold-glow-55);
	}

	.hex-stat--sm .hex-stat__value {
		font-size: var(--text-xl);
		text-shadow: none;
	}
</style>