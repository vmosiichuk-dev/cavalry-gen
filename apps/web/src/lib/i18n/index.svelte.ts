import type { Translation } from '@cavalry-gen/shared-types';
import { uk } from '@cavalry-gen/shared-types';

export const LL = $state<Translation>(uk);

export function setLocale(lang: 'uk') {
	if (lang !== 'uk') {
		throw new Error(`Unsupported locale: ${lang}`);
	}
}

export function initI18n() {
	setLocale('uk');
}
