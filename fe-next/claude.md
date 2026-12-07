# LexiClash app (fe-next)

> Be extremely concise. Sacrifice grammar for brevity.

Proof commands and repo-wide rules: [../CLAUDE.md](../CLAUDE.md). Scripts: `package.json`.

## Where things live (non-obvious)
- One package, two servers: `server.ts` runs Express + Socket.IO and hands the rest to Next. Express answers `/api/*` paths listed in `server/middleware.ts` (`EXPRESS_API_ROUTES`) before Next sees them, and `lib/seo/nextHandleGate.ts` 404s unknown root paths before Next rewrites run.
- `backend/` is the game server (socket handlers in `backend/handlers`, state in `backend/modules`). A Next route can import it, which makes it web code: match the importing file's import style.
- `host/` and `player/` are the multiplayer TV and phone screens; `components/` holds everything else.
- Tests: `vitest.config.ts` (frontend, node + dom projects) and `backend/vitest.config.ts`. A test that reads source files runs on PRs only if its name contains `guard`.

## Constraints
- UI text via `t()` (LanguageContext), keys in all 6 locales; Hebrew RTL.
- Validate input on both client and server; close sockets and clear timers you create.
- WCAG 2.1 AA. Functional components + hooks; Tailwind v4 with `neo-*` tokens.
- A failing test may have found a bug: fix the bug, not the test.
- Customer emails: `lib/email/kit/neoEmail` + a template in `lib/email/templates/` + a `lib/email/samples/*.sample.ts` entry. `emails/` is retired (guard test fails on new files).

## Read when relevant
- Building or restyling UI: `.claude/docs/design-system.md`, `.claude/docs/responsive-design.md`.
- Writing backend handlers/modules: `.claude/docs/backend-patterns.md`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
