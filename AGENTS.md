# Oriz Text: agent instructions

## Commands

Run in `site`; commands come from `site/package.json`.

- Install: `pnpm install`.
- dev: `pnpm run dev`.
- build: `pnpm run build`.
- typecheck: `pnpm run typecheck`.
- check: `pnpm run check`.
- lint: `pnpm run lint`.
- test: `pnpm run test`.
- check:budget: `pnpm run check:budget`.
- preview: `pnpm run preview`.

## Ownership

- This scope is `subs/oriz-apps/subs/oriz-apps-oriz-text` inside the ORIZ family.
- Repository knowledge: [okf/index.md](./okf/index.md).
- Family instructions: [oriz-site AGENTS.md](../../../../AGENTS.md).
- Workspace standards: [C:/ws/AGENTS.md](../../../../../../../../AGENTS.md).
- Parent instructions: [AGENTS.md](../../AGENTS.md).
- Parent bundle: [okf/index.md](../../okf/index.md).
- Parent instructions: [AGENTS.md](../../AGENTS.md).
- Put implementation details and review lessons in the owning repository bundle. Work in the child first, then update parent Git pointers bottom-up.
- This checkout still uses Next.js according to its manifest. That is a retained implementation, not the family's current Astro direction.

## Rules

- Keep every page at or under 220 KB gzipped first-load JS (`pnpm check:budget`).
- Keep `out/` under 19,000 files and zero `.map` files (`scripts/check-files.ts`).
- Static Worker only (`wrangler.jsonc`): no `main` script, `assets.base_path: "/text"`, `not_found_handling: "404-page"`.
- AI runs only in the browser via `@chirag127/oz-ai` + `<AiAssist>`, after once-per-device consent. Never place ads on AI tool pages.
- Every tool is registered once in `lib/tools/registry.ts` (drives sidebar, home page, sitemap, `llms.txt`, SEO and JSON-LD).
- OKF v0.3 notes live in `okf/`. Never create `CLAUDE.md` or `log.md`.
- Keep credentials out of tracked files. Preserve existing child work. Do not create CLAUDE.md or log.md.
