import { BrainCog, FolderBookmark, Orbit, UsersRound } from '@lucide/svelte';
import type { Component } from 'svelte';

export interface NavItem {
	label: string;
	href: string;
	icon: Component;
}

export const navItems: NavItem[] = [
	{ label: 'Ядро', href: '/', icon: Orbit },
	{ label: 'Спектри', href: '/spectres', icon: UsersRound },
	{ label: 'Катафракти', href: '/cataphracts/generator', icon: BrainCog },
	{ label: 'Ресурси', href: '/resources', icon: FolderBookmark },
];
