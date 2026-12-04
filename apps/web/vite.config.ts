import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	// The ~833 kB chunk is pdfmake's runtime (PDFKit/fontkit/brotli), pulled in
	// only by the dynamic import in ShareSheet when exporting a PDF. It is not
	// part of the initial bundle, so the default 500 kB warning is noise here.
	build: {
		chunkSizeWarningLimit: 1000,
	},
	// gsap@3.15 ships an ESM `index.js` with no `"type": "module"` in its
	// package.json. Vercel's function loader resolves the bare `import "gsap"`
	// emitted in SSR chunks to that file and parses it as CJS, throwing a
	// SyntaxError on every request. Bundling it into the server output avoids
	// the runtime import entirely.
	ssr: {
		noExternal: ['gsap'],
	},
	plugins: [
		sveltekit({
			adapter: adapter({
				runtime: 'nodejs26.x',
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
