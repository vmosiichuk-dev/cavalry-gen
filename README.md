# Cavalry Generator

A web-based generator for the Ukrainian tabletop RPG **Cavalry** (Кавалерія) by Oleksandr Trifin / M87 Games.

## Status
Work in progress — POC phase. Currently building the Spectre generator.

## Stack
- SvelteKit 5 (runes) + Vite 8
- TypeScript 6.x
- pnpm workspaces + Turbo
- Biome (lint/format)
- Vitest + happy-dom (testing)
- typesafe-i18n (Ukrainian base locale)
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

## License
MIT
