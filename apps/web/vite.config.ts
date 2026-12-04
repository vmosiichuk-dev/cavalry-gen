import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				runtime: 'nodejs24.x',
			}),
			preprocess: vitePreprocess(),
			// SvelteKit 3 replaced the built-in `$lib` alias with `#lib` (Node
			// subpath imports). Keep the existing `$lib/...` imports working via
			// the officially documented legacy `alias` fallback until a separate
			// step migrates them to `#lib`.
			alias: { $lib: 'src/lib' },
		}),
	],
});
