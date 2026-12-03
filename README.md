# Cavalry Generator

A web-based generator for the Ukrainian tabletop RPG **Cavalry** (Кавалерія) by Alexander Trifan.

## Status
Work in progress — POC phase. Currently building the Spectre generator.

## Stack
- Svelte 5 (runes) + SvelteKit 3 + Vite 8
- TypeScript 6.x
- pnpm workspaces + Turbo
- Biome (lint/format)
- Vitest (testing)
- Hardcoded Ukrainian UI text (no i18n runtime)
- pdfmake (client-side PDF generation)

## Development
```bash
pnpm install
pnpm run dev
```

## Scripts
- `pnpm run build` — Production build
- `pnpm run check` — Type-check everything
- `pnpm run test` — Run tests
- `pnpm run lint` — Lint
- `pnpm run lint:fix` — Lint and fix
- `pnpm run format` — Format
