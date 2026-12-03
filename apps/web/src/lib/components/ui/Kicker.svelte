<script lang="ts">
	type Props = { text: string; maxCharacters?: number };
	let { text, maxCharacters = 30 }: Props = $props();

	const letterSpacing = 0.35;

	const getMaxWidth = (characters: number): number => {
		const maxWidth = characters * (1 + letterSpacing);
		return Math.round(maxWidth * 100) / 100;
	};

	const maxWidth = $derived(getMaxWidth(maxCharacters));
</script>

<span class="kicker">
	<span class="kicker-line" aria-hidden="true"></span>

	<span
		class="kicker-text"
		style="max-width: {maxWidth}ch; letter-spacing: {letterSpacing}ch"
	>
		{@html text}
	</span>
</span>

<style>
	.kicker {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.35ch;
		color: var(--gold-dim);
	}

	.kicker-line {
		flex: 1 1 auto;
		min-width: 2rem;
		height: 1px;
		background: var(--gold-dim);
	}

	.kicker-text {
		display: inline-block;
		text-align: right;
		text-wrap: balance;
	}
</style>
