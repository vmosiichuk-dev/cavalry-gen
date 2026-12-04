import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	// Keep in sync with the `alias` in vite.config.ts — SvelteKit 3 removed the
	// built-in `$lib` alias. Vitest uses its own config file, so the option must
	// be repeated here for the `$lib/...` imports in tests to resolve.
	plugins: [sveltekit({ alias: { $lib: 'src/lib' } })],
	test: {
		include: ['src/**/*.test.ts'],
		passWithNoTests: true,
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html'],
			include: ['src/lib/**/*.ts'],
			exclude: ['src/lib/**/*.test.ts', 'src/lib/**/index.ts'],
		},
	},
});
