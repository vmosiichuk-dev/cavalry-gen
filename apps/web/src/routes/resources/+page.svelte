<script lang="ts">
	import {
		BookOpen,
		ChevronDown,
		CirclePlay,
		ExternalLink,
		Globe,
		Heart,
		Music,
	} from '@lucide/svelte';
	import { Collapsible } from 'bits-ui';
	import { PageHero } from '$lib/components/layout/index.js';
	import { Panel, PanelHeader } from '$lib/components/ui/index.js';
	import { LL } from '$lib/i18n/index.svelte.js';

	interface ResourceLink {
		href: string;
		label: string;
		description: string;
	}

	interface ResourceSection {
		id: string;
		icon: typeof Globe;
		title: string;
		links: ResourceLink[];
	}

	const panels: ResourceSection[] = [
		{
			id: 'official',
			icon: Globe,
			title: LL.resources.panels.official.title,
			links: [
				{
					href: 'https://m87games.com/',
					label: LL.resources.links.m87games.label,
					description: LL.resources.links.m87games.description,
				},
				{
					href: 'https://www.patreon.com/cw/m87games',
					label: LL.resources.links.patreon.label,
					description: LL.resources.links.patreon.description,
				},
			],
		},
		{
			id: 'campaigns',
			icon: CirclePlay,
			title: LL.resources.panels.campaigns.title,
			links: [
				{
					href: 'https://www.youtube.com/watch?v=TqojeiyjTu0&list=PL2zoJ5Mco28pMShErqXngbEWYwr65IDCb',
					label: LL.resources.links.pisnyaTumaniv.label,
					description: LL.resources.links.pisnyaTumaniv.description,
				},
				{
					href: 'https://pisnia-tumaniv.pages.dev/',
					label: LL.resources.links.wikiPisnya.label,
					description: LL.resources.links.wikiPisnya.description,
				},
				{
					href: 'https://www.youtube.com/watch?v=ijtUj3Rp9aA&list=PLI34zhIy8ncPHKhmbOeQl5ZlJcoxBUFnI',
					label: LL.resources.links.yarnazivSpochyn.label,
					description: LL.resources.links.yarnazivSpochyn.description,
				},
			],
		},
		{
			id: 'inspiration',
			icon: Music,
			title: LL.resources.panels.inspiration.title,
			links: [
				{
					href: 'https://www.youtube.com/watch?v=Wrq84yClS1E&list=PL2zoJ5Mco28pzZrzzU2v4njM4cTSZbYpS&index=1',
					label: LL.resources.links.playlistYoutube.label,
					description: LL.resources.links.playlistYoutube.description,
				},
				{
					href: 'https://open.spotify.com/playlist/01ZpVWBPkgSXJLv0DiEiCZ?si=80fdaa08e10740f0',
					label: LL.resources.links.playlistSpotify.label,
					description: LL.resources.links.playlistSpotify.description,
				},
				{
					href: 'https://music.youtube.com/playlist?list=PLN-fzNlJvc20&si=bUmy5xykJDI8ptAZ',
					label: LL.resources.links.playlistYTMusic.label,
					description: LL.resources.links.playlistYTMusic.description,
				},
			],
		},
	];

	let openStates = $state(panels.map((_, i) => i === 0));
</script>

<svelte:head>
	<title>Ресурси — Cavalry Generator</title>
	<meta name="description" content="Корисні матеріали, кампанії та спільнота навколо НРІ Кавалерія." />
</svelte:head>

<div class="resources-page">
	<PageHero
		statusMain="РЕСУРСИ // ДОСТУПНІ"
		statusActive="ЗОВНІШНІ ДЖЕРЕЛА"
		kickerText={LL.resources.lore}
		kickerMaxCharacters={21}
		title={LL.resources.title}
		description={LL.resources.description}
	>
		{#snippet titleSnippet()}
			<img
				class="hero-title-img"
				src="/deco/cavalry-title-3.png"
				alt=""
				width="2752"
				height="570"
			/>
		{/snippet}
	</PageHero>

	<div class="panels">
		{#each panels as panel, index (panel.id)}
			<Panel class="grain">
				<Collapsible.Root bind:open={openStates[index]}>
					<Collapsible.Trigger>
						{#snippet child({ props })}
							<div {...props} class="panel-trigger">
								<PanelHeader icon={panel.icon} title={panel.title} />
								<span
									class={['panel-trigger__chevron', openStates[index] && 'panel-trigger__chevron--open']}
								>
									<ChevronDown size={16} />
								</span>
							</div>
						{/snippet}
					</Collapsible.Trigger>
					<Collapsible.Content class="collapsible-content">
						<div class="panel-body">
							<ul class="link-list">
								{#each panel.links as link (link.href)}
									<li>
										<a
											href={link.href}
											target="_blank"
											rel="noopener noreferrer"
											class="resource-link"
										>
											<span class="link-text">
												<span class="link-label">{link.label}</span>
												<span class="link-desc">{link.description}</span>
											</span>
											<span class="link-arrow">
												<ExternalLink size={14} strokeWidth={1.5} />
											</span>
										</a>
									</li>
								{/each}
							</ul>
						</div>
					</Collapsible.Content>
				</Collapsible.Root>
			</Panel>
		{/each}
	</div>
</div>

<style>
	.hero-title-img {
		width: 70%;
		max-width: 560px;
		object-fit: cover;
		filter: drop-shadow(0 0 15px var(--gold-glow-55));
	}

	.resources-page {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		padding: var(--space-md);
		max-width: 1200px;
		width: 100%;
		flex: 1;
	}

	.panels {
		display: flex;
		flex-direction: column;
		flex: 1;
	}

	.panel-trigger {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
		cursor: pointer;
		padding-right: var(--space-md);
		transition: background 0.15s ease;
	}

	.panel-trigger:hover {
		background: var(--surface-26-30);
	}

	.panel-trigger:focus-visible {
		outline: 2px solid var(--gold);
		outline-offset: -2px;
	}

	.panel-trigger :global(.panel-header) {
		border-bottom: none;
		background: none;
		flex: 1;
	}

	.panel-trigger__chevron {
		display: inline-flex;
		flex-shrink: 0;
		color: var(--gold-dim);
		transition: transform 0.2s ease, color 0.2s ease;
	}

	.panel-trigger__chevron--open {
		transform: rotate(180deg);
	}

	:global(.collapsible-content) {
		overflow: hidden;
	}

	:global(.collapsible-content[data-state='open']) {
		animation: collapsible-down 0.2s ease-out;
	}

	:global(.collapsible-content[data-state='closed']) {
		animation: collapsible-up 0.2s ease-out;
	}

	@keyframes collapsible-down {
		from {
			height: 0;
		}
		to {
			height: var(--bits-collapsible-content-height);
		}
	}

	@keyframes collapsible-up {
		from {
			height: var(--bits-collapsible-content-height);
		}
		to {
			height: 0;
		}
	}

	.panel-body {
		background: var(--background);
	}

	.link-list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.link-list :global(li) {
		padding-inline-start: 0;
	}

	.link-list li:first-child .resource-link {
		border-top: 1px solid var(--border);
	}

	.link-list li:last-child .resource-link {
		border-bottom: none;
	}

	.resource-link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		padding: var(--space-md);
		border-bottom: 1px solid var(--border);
		color: var(--foreground);
		text-decoration: none;
		transition: color 0.15s ease;
	}

	.resource-link:hover {
		color: var(--gold);
	}

	.link-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		flex: 1;
	}

	.link-label {
		font-family: var(--font-sans);
		font-size: var(--text-md);
		font-weight: 600;
		color: var(--foreground);
		text-wrap: balance;
	}

	.resource-link:hover .link-label {
		color: var(--gold);
	}

	.link-desc {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.18em;
		color: var(--muted-foreground);
	}

	.link-arrow {
		flex-shrink: 0;
		color: var(--muted-foreground);
		transition: color 0.15s ease;
	}

	.resource-link:hover .link-arrow {
		color: var(--gold);
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 640px) {
		.resources-page {
			padding: var(--space-xl);
		}
	}
	*/
</style>
