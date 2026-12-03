<script lang="ts" module>
	export type TabItem = {
		id: string;
		label: string;
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		tabs: TabItem[];
		activeTab: string;
		onTabChange: (id: string) => void;
		children: Snippet;
	};

	let { tabs, activeTab, onTabChange, children }: Props = $props();
</script>

<div class="tab-card grain">
	<div class="tab-card__header scanlines">
		{#each tabs as tab}
			<button
				type="button"
				class={['tab-card__btn', activeTab === tab.id && 'tab-card__btn--active']}
				onclick={() => onTabChange(tab.id)}
			>
				<span class="tab-card__label">{tab.label}</span>
			</button>
		{/each}
	</div>

	<div class="tab-card__body">
		{@render children()}
	</div>
</div>

<style>
	.tab-card {
		display: flex;
		flex-direction: column;
		gap: 0;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--bg-base-80);
		position: relative;
		overflow: hidden;
	}

	.tab-card.grain::before {
		z-index: 40;
	}

	.tab-card__header {
		position: relative;
		z-index: 10;
		display: flex;
		align-items: stretch;
		border-bottom: 1px solid var(--gold-border-16);
		background: var(--surface-26-40);
		padding: 0;
	}

	.tab-card__btn {
		position: relative;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		gap: var(--space-xs);
		flex: 1;
		padding: 0.75rem 0;
		background: transparent;
		border: none;
		border-right: 1px solid var(--gold-border-16);
		cursor: pointer;
		color: var(--muted-foreground);
		transition: color 0.15s ease, background 0.15s ease;
	}

	.tab-card__btn:last-child {
		border-right: none;
	}

	.tab-card__btn:hover {
		color: var(--foreground);
		background: var(--surface-26-60);
	}

	.tab-card__btn--active {
		color: var(--gold);
		box-shadow: inset 0 3px 16px var(--black-50),
			inset 0 1px 3px oklch(0 0 0 / 0.6);
	}

	.tab-card__label {
		font-family: var(--font-industrial);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.14em;
	}

	.tab-card__body {
		/*padding: var(--space-lg) var(--space-md);*/
		padding: var(--space-md) var(--space-md) var(--space-lg);
		gap: var(--space-md);
		display: grid;
	}
</style>
