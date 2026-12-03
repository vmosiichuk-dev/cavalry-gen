<script lang="ts">
	import { page } from '$app/state';
	import { navItems } from './navConfig.js';

	const isActive = (href: string) => {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	};
</script>

<nav class="nav-rail" aria-label="Навігація">
	{#each navItems as item}
		{@const active = isActive(item.href)}
		<div class="nav-rail__item-wrapper">
			{#if active}
				<span class="nav-rail__indicator" aria-hidden="true"></span>
			{/if}
			<a
				href={item.href}
				class={['nav-rail__item', active && 'nav-rail__item--active']}
				aria-current={active ? 'page' : undefined}
			>
				<item.icon size={20} strokeWidth={2} />
				<span class="nav-rail__label">{item.label}</span>
			</a>
		</div>
	{/each}
</nav>

<style>
	.nav-rail {
		display: none;
		flex-direction: column;
		align-items: center;
		gap: var(--space-xs);
		width: 4.5rem;
		padding: var(--space-sm) 0;
		border-radius: 2px;
		border: 1px solid var(--border);
		background: var(--surface-26-30);
		position: fixed;
		left: var(--space-md);
		top: 50%;
		transform: translateY(-50%);
		z-index: 90;
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 1280px) {
		.nav-rail {
			display: flex;
		}
	}
	*/

	.nav-rail__item-wrapper {
		position: relative;
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: center;
	}

	.nav-rail__indicator {
		position: absolute;
		left: 0;
		width: 2px;
		height: 2.25rem;
		background: var(--gold);
		box-shadow: 0 0 0 1px var(--gold-72-40), 0 0 24px var(--gold-72-25);
	}

	.nav-rail__item {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 2px;
		width: 100%;
		padding: var(--space-xs) 0;
		color: var(--muted-foreground);
		transition: color 0.15s ease;
		border: none;
		background: transparent;
		cursor: pointer;
		text-decoration: none;
	}

	.nav-rail__item:hover {
		color: var(--foreground);
	}

	.nav-rail__item--active {
		color: var(--gold);
	}

	.nav-rail__label {
		font-family: var(--font-mono);
		font-size: 8px;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		line-height: 1;
	}
</style>