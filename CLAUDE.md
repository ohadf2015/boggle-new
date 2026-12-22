# LexiClash

> Be extremely concise. Sacrifice grammar for brevity.

The app is `fe-next/` (Next.js 16 App Router + an Express/Socket.IO server in the same package, Supabase, Redis). Standards: [fe-next/CLAUDE.md](fe-next/CLAUDE.md). `AGENTS.md` is a symlink to this file. Rules in `.claude/rules/` load by path: most only when you touch files they govern.

## Prove a change (run from fe-next/, under `bash -c` — zsh does not word-split a file list)
- Tests for what you touched: `npx vitest related <files> --run` (backend files: add `--config backend/vitest.config.ts`). Read the "Tests N passed" line: "No test files found" exits 0 and proves nothing.
- Types: `NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit` (a bare run can die out of memory and print 0 errors). Needs `npx tsx scripts/build-i18n-assets.ts --skip-brotli` once in a fresh worktree.
- Lint: `npx eslint <files>`. Full `npm run test` / `npm run build` once, before merge.
- SEO snippets: `node scripts/ci/check-seo-freeze.mjs` (checks every commit on the branch since origin/master).

## Always
- UI text through `t('key')`, with the key in all 6 locales (en he sv ja es ru; Hebrew is RTL, check `?locale=he`).
- Test first for behaviour changes; max 500 lines per file.
- Product/UX PR that should be graded: column-0 `GR-Intervention: surface=… kind=ux|bugfix|feature metric=… hypothesis="…"` (see `.claude/rules/10-git.md`). Not for radar/* SEO PRs, docs, refactors or detector opt-outs.

## Environment
- Redis: `brew install redis && redis-server`; copy `fe-next/.env.example` → `.env.local` and add Supabase keys.
- `cd fe-next && npm install && npm run dev`

## Finding code

Ask the code graph before you grep or open whole files: `.claude/code-graph find|callers|uses|outline|tests <name or file>`. It answers with `path:line` hits, so read only those lines. Grep for strings, copy and config, or when it answers "none". It installs itself once and refreshes before every lookup, so there is no need to read the script.
