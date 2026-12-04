<script lang="ts">
	import { page } from '$app/state';
	import { navItems } from './navConfig.js';

	const isActive = (href: string) => {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	};
</script>

<nav class="mobile-nav" aria-label="Мобільна навігація">
	{#each navItems as item}
		{@const active = isActive(item.href)}
		<a
			href={item.href}
			class={['mobile-nav__item', active && 'mobile-nav__item--active']}
			aria-current={active ? 'page' : undefined}
		>
			{#if active}
				<span class="mobile-nav__active-line" aria-hidden="true"></span>
			{/if}
			<item.icon size={20} strokeWidth={2} />
			<span class="mobile-nav__label">{item.label}</span>
		</a>
	{/each}
</nav>

<style>
	.mobile-nav {
		display: flex;
		align-items: stretch;
		justify-content: space-around;
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 100;
		background: oklch(0.185 0.009 68);
		border-top: 1px solid var(--border);
		padding-bottom: env(safe-area-inset-bottom, 0);
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 1280px) {
		.mobile-nav {
			display: none;
		}
	}
	*/

	.mobile-nav__item {
		position: relative;
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		padding: var(--space-sm) 0;
		color: var(--muted-foreground);
		text-decoration: none;
		transition: color 0.15s ease;
		border: none;
		background: transparent;
		cursor: pointer;
	}

	.mobile-nav__item:hover {
		color: var(--foreground);
	}

	.mobile-nav__item--active {
		color: var(--gold);
	}

	.mobile-nav__label {
		font-family: var(--font-mono);
		font-size: 8px;
		text-transform: uppercase;
		letter-spacing: 0.14em;
	}

	.mobile-nav__active-line {
		position: absolute;
		inset: 0 0.75rem auto 0.75rem;
		height: 2px;
		background: var(--gold);
		box-shadow: 0 0 0 1px var(--gold-72-40), 0 0 24px var(--gold-72-25);
	}
</style>