<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		children: Snippet;
		class?: ClassValue;
		standalone?: boolean;
	};

	let { children, class: className = '', standalone = false }: Props = $props();
</script>

<section class={['panel grain', standalone && 'panel--standalone', className]}>
	{@render children()}
</section>

<style>
	.panel {
		position: relative;
		overflow: hidden;
		border: 1px solid var(--border);
		border-bottom: none;
		background: var(--surface-21-70);
	}

	/* Positional corners only apply to panels stacked in a group, never to
	   standalone ones (e.g. the Play page), which are fully rounded on their own. */
	.panel:not(.panel--standalone):first-child {
		border-radius: 6px 6px 0 0;
	}

	.panel:not(.panel--standalone):last-child {
		border-radius: 0 0 6px 6px;
		border-bottom: 1px solid var(--border);
	}

	/* A lone grouped panel matches both :first-child and :last-child; keep it
	   fully rounded instead of inheriting square top corners. Must stay last. */
	.panel:not(.panel--standalone):only-child {
		border-radius: 6px;
		border-bottom: 1px solid var(--border);
	}

	.panel--standalone {
		border-radius: 6px;
		border-bottom: 1px solid var(--border);
	}
</style>
