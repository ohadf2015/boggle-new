---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - ".github/**"
  - "fe-next/scripts/**"
  - "scripts/**"
  - "fe-next/vitest.config.ts"
  - "fe-next/backend/vitest.config.ts"
  - "fe-next/app/api/cron/**"
---

# Pitfalls: tests, CI, cron and scripts

## Class 4 — Silent failure (no-op that emits nothing)

- [ ] Every early-`return`/abort on an error condition: does it ALERT (Telegram/log) or just vanish? Silent no-op on error = forbidden in nightly/cron paths.
- [ ] Time-based guards (timeouts, watchdogs): distinguish "killed/timed-out" (rc 124) from "passed cleanly". Never treat an inconclusive kill as success.
- [ ] String-matching external tool output (glyphs, status words): match ASCII substrings (`Connected`), not Unicode glyphs that the tool may change.
- [ ] Querying a table for a job's input: assert the row count is plausible. Zero rows for a job that should always have work = alert, not silent success.
- [ ] **Supabase PAT:** always mint with **Expires = Never**. Default `sbp_` tokens expire in 30 days and die silently mid-nightly. See `nightly-supabase-mcp-token-expiry`.
- [ ] **A test that reads source files instead of importing them runs on a PR only if its filename contains `guard`.** PR CI runs the tests related to the changed files plus `vitest run guard`; a scanning test named anything else (e.g. `educationBorderContrast.test.ts`) first runs on master, after the merge. Name new scanning tests `*.guard.test.ts`. In 2026-11, three PRs merged green onto a master that this test kept red.
- [ ] **A test-runner config key the runner dropped is ignored without a warning.** Vitest 4 removed `environmentMatchGlobs`, so every logic test ran in happy-dom for months and CI shards spent 4-5x longer in setup than in tests. After a test-tooling upgrade, check each config key still exists in the new version's types. Logic tests run in the `node` project of `vitest.config.ts`; a file there that needs a DOM starts with `// @vitest-environment happy-dom`. `__tests__/vitestNodeEnv.guard.test.ts` fails if the node project stops applying.
