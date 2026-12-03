<script lang="ts">
	import type { Component } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		index?: string;
		icon?: Component;
		title: string;
		subtitle?: string;
		class?: ClassValue;
	};

	let { title, subtitle, class: className = '' }: Props = $props();
</script>

<div class={['panel-header', className]}>
	<div class="panel-header__titles">
		<h3 class="panel-header__title">{title}</h3>
		{#if subtitle}
			<p class="panel-header__subtitle">{subtitle}</p>
		{/if}
	</div>
</div>

<style>
	.panel-header {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		border-bottom: 1px solid var(--gold-border-16);
		background: linear-gradient(to right, var(--surface-26-60), transparent);
		padding: var(--space-md);
	}

	.panel-header__titles {
		min-width: 0;
	}

	.panel-header__title {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.22em;
		color: var(--foreground);
		margin: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.panel-header__subtitle {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--muted-foreground);
		margin: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>