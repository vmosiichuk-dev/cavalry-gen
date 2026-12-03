<script lang="ts">
	import { Button, MemoryCard } from '$lib/components/ui/index.js';
	import { memoryPrompts } from '$lib/constants/spectre.js';
	import { spectre } from '$lib/stores/spectreStore.svelte.js';

	const handleSkip = () => {
		spectre.set.step(7);
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const getMemory = (index: number): string => spectre.build.memories?.[index] ?? '';

	const lostIndices = $derived(spectre.build.playState?.lostMemoryIndices ?? []);
	const visiblePrompts = $derived(
		memoryPrompts.map((prompt, i) => ({ prompt, i })).filter(({ i }) => !lostIndices.includes(i))
	);

	// const filledCount = $derived(
	// 	spectre.build.memories?.filter((m) => m && m.trim().length > 0).length ?? 0
	// );
</script>

<div class="memories">
	<h2>Спогади</h2>

	<p class="memories__hint">
		Це п'ять Спогадів Спектра — втративши їх, Спектр загубить себе й стане Спустошеним. Такий персонаж переходить в руки Літописця, для нього гра закінчується.
	</p>

	<div class="memories__skip">
		<p class="memories__skip-text">
			Цей крок можна заповнити зараз або пропустити й повернутись пізніше.
		</p>
		<Button variant="primary-alt" class="memories__skip-btn" onclick={handleSkip}>
			Пропустити крок
		</Button>
	</div>

	<div class="memories__list">
		{#each visiblePrompts as { prompt, i }}
			<MemoryCard
				index={i}
				{prompt}
				value={getMemory(i)}
				onchange={(text) => spectre.set.memory(i, text)}
			/>
		{/each}
	</div>

<!--	<p class="memories__progress">{filledCount} / {memoryPrompts.length} спогадів записано</p>-->
</div>

<style>
	.memories {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.memories__skip {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		padding: var(--space-md);
		border: 1px ridge var(--color-10);
		border-radius: 6px;
		overflow: hidden;
	}

	.memories__skip-text {
		font-size: var(--text-md);
		color: var(--cav-text-muted);
		margin: 0;
		text-wrap: balance;
	}

	:global(.memories__skip-btn) {
		min-width: 8.5rem;
	}

	.memories__hint {
		font-size: var(--text-md);
		color: var(--muted-foreground);
		margin: -1rem 0 0;
		text-wrap: balance;
	}

	.memories__list {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	/*.memories__progress {*/
	/*	font-family: var(--font-mono);*/
	/*	font-size: 10px;*/
	/*	font-weight: 600;*/
	/*	text-transform: uppercase;*/
	/*	letter-spacing: 0.18em;*/
	/*	color: var(--muted-foreground);*/
	/*	margin: 0;*/
	/*}*/
</style>
