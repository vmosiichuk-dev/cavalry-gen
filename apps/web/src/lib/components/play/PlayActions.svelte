<script lang="ts">
	import type { SpectreBuild } from '@cavalry-gen/shared-types';
	import { Printer, Save, Share2 } from '@lucide/svelte';
	import ShareSheet from '$lib/components/spectre/ShareSheet.svelte';
	import { Button } from '$lib/components/ui/index.js';

	type Props = {
		build: SpectreBuild;
		onSaveToLibrary?: () => void | Promise<void>;
	};

	let { build, onSaveToLibrary }: Props = $props();

	let shareOpen = $state(false);

	const handlePrint = () => {
		if (typeof window !== 'undefined') {
			window.print();
		}
	};
</script>

<div class="play-actions">
	{#if onSaveToLibrary}
		<Button variant="primary" onclick={onSaveToLibrary}>
			<Save size={16} strokeWidth={2} />
			Зберегти
		</Button>
	{/if}

	<Button variant="secondary" onclick={() => { shareOpen = true; }}>
		<Share2 size={16} strokeWidth={2} />
		Поділитися
	</Button>

	<Button variant="secondary" onclick={handlePrint}>
		<Printer size={16} strokeWidth={2} />
		Друк
	</Button>
</div>

<ShareSheet open={shareOpen} {build} onClose={() => { shareOpen = false; }} />

<style>
	.play-actions {
		display: flex;
		gap: var(--space-md);
		justify-content: center;
		padding-block: var(--space-sm);
		flex-wrap: wrap;
	}

	@media print {
		.play-actions {
			display: none !important;
		}
	}
</style>
