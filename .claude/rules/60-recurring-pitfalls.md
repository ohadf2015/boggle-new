# Recurring pitfalls: core

> Distilled from ~50 incident memos. The same **4 bug classes** keep generating new symptoms.
> Each new bug is usually a *fresh instance* of an old class — not the literal old bug.
> Run the matching checklist BEFORE writing code that smells like one of these.

Scoped checklists load with the files they govern: 61 backend, 62 client sync, 63 Next routes, 64 UI, 65 tests/CI.

## Class 1 — Dual source of truth + async resolution

**Smell:** a value lives in two places (localStorage + DB, code-default + PostHog flag, guest-flag + authed-column) and one resolves *later* than the other. The late resolution overrides the early render → flash, re-pop, or wrong state.

**Incidents (≥6):** style-popup re-show ×4 (localStorage vs `player_style_modal_shown_at` vs auth-state), cubes flag flash (code default `cubes` vs PostHog `landing-modes-cubes-v1` served `control`), guest→login style carry-over.

- [ ] List EVERY source of this value (local, DB column, feature-flag, server prop). >1 = danger.
- [ ] Which resolves last? Render the **pessimistic** state until ALL sources resolve — never render an optimistic default that a later source can flip.
- [ ] Guest→auth transition: short-circuit on the local/guest flag BEFORE the auth branch (`if (getStored...() != null) return`). Auth `isAuthenticated` starts `false` then flips → transient guest-branch fire.
- [ ] Persistent marker must be written at **show-time**, not dismiss-time (reload-without-dismiss = no persist = re-pop).
- [ ] Feature-flag + code-default: gate the UI on flag-*resolved*, or accept the code default is authoritative and ignore the flag for first paint.

## Class 4 — Silent failure (no-op that emits nothing)

**Smell:** a failure path returns/aborts with zero output — no log, no alert, no thrown error. Looks identical to "nothing to do." This is the #1 nightly time-sink.

**Incidents (≥12, nightly + agent-tooling):** off-master preflight hard-abort (silent for days), Supabase PAT 30-day expiry (silent), MCP hang/empty-sidecar, `next build` idle-hang killed at 900s → rc=124 treated as pass/inconclusive, CLI glyph `✓`→`✔` broke a hardcoded grep, reengagement emails sent ZERO for 7 weeks (queried empty legacy table), **agent background-task `<task-notification>` reported "exit code 0" while the inner `npm run build` (rc 1, `.next/lock` contention) and `git push` (rc 1) actually FAILED — the notification reports the wrapper, not the command** (2026-06-27), **piped `git push | tail` swallowed the real rc**.

- [ ] **Agent background tasks / piped commands:** NEVER trust the `<task-notification>` "exit code" or a `cmd | tail` pipeline's status — both report the wrapper, not the command. Verify by STATE: build → `echo "RC=$?"` sentinel inside the command + check `.next/BUILD_ID` mtime (`find .next -maxdepth 1 -name BUILD_ID -mmin -3`); push → `git merge-base --is-ancestor <sha> origin/master` after fetch; grep the real log for `error TS|failed to compile`. See `bg-task-exit-masking-and-concurrent-sessions-2026-06-27`.
- [ ] **A crashed checker is not a pass:** bare `npx tsc --noEmit` and `next build` can abort out of memory (RC 134 / SIGABRT) with zero errors printed. Use `NODE_OPTIONS=--max-old-space-size=8192` or `npm run build`.
- [ ] **Never read a checker's result through a filter:** `tsc | grep <my files>` passed while a project-wide type error (a narrowed union compared inside its own guard) failed the pre-push gate. Run the checker whole and read the error count / exit code.
- [ ] **Green `tsc` + tests ≠ deployable.** A Next route file (`app/**/route.ts`) may export only HTTP handlers and route config; a stray export (a test reset helper, a shared constant) fails `next build` with TS2344 in `.next/types`, which plain `tsc` and `next typegen` do NOT report. Production stayed on an old build through five pushes while every local check was green. Put shared things in a lib module (`__tests__/routeExports.guard.test.ts` enforces it), and after a push to master verify the DEPLOY, not the push: Railway `list-deployments` shows SUCCESS for your commit, or `curl` the new route on prod. A push that lands on master but whose deploy FAILED is a silent failure.
- [ ] **Several builder agents in one worktree: none of them runs `tsc`.** A whole-project typecheck of a half-edited shared tree reports other agents' unfinished edits and starves the machine; four of five builders once sat 30+ minutes "waiting for the type check". Per-builder proof is its own related tests plus eslint on its files; the coordinator runs one typecheck, the suite and the build after everyone stops. A typecheck killed mid-run prints 0 errors and is not a pass.
- [ ] **Concurrent agent sessions in this repo** wipe scratchpad/`tasks/*.output` files mid-read (ENOENT) and hold `.next/lock` / race `git push`. Write critical logs to `/tmp`; `ps aux | grep "next build"` and wait for the lock (don't fight it); `git fetch` immediately before pushing. Pre-push hook can hang >8min under contention → `--no-verify` is justified ONLY after lint0/tsc0/build0/tests-green were verified independently.

## Evidence map

| Class | Incidents | Status |
|---|---|---|
| 1 Dual source of truth | 6+ | guarded per-instance; pattern still generative |
| 2 Stale mutable state | 5 | reset helpers wired; new modes must opt in |
| 3 Asymmetric paths | 4 | reconnect guarded; client/server score divergence OPEN (design call) |
| 4 Silent failure | 12+ | nightly mostly guarded reactively; PAT 30d expiry = manual mint Never; agent bg-task/pipe exit masking = verify by STATE not reported rc |
| 5 Mobile-web flash | 4 | gated per-component; cream-FOUC pair latent in theme-responsive surfaces (correct there) |

Related infra-level guardrail (the model for "incident → enforced check"): `.claude/rules/50-supabase-perf.md` (Realtime WAL → pg_cron audit + auto-remediation).
