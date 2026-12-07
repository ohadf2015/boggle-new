---
paths:
  - "fe-next/backend/**"
  - "fe-next/server/**"
  - "fe-next/shared/**"
  - "fe-next/server.ts"
---

# Pitfalls: backend game state, sockets, data access

## Class 2 — Stale mutable state across rounds + split reset paths

**Smell:** a long-lived mutable object (bot, room, score map) is reused across rounds/games, and the reset logic has **mode-specific branches** — one branch forgets to reset.

**Incidents (≥5):** blast bots frozen at 0 (classic-only reset path never ran for blast; `bot.score` stale from round N-1), reused score in fresh round (`resetGameForNewRound` zeroed players but not bots).

- [ ] Any object that survives a round boundary? It needs an explicit per-round reset.
- [ ] Is the reset behind a mode `if`? Every mode that reuses the object must hit a reset — prefer ONE shared `resetXForNewRound()` called unconditionally over per-mode branches.
- [ ] New mode added? Grep every `resetScoresForNewRound` / `resetBotsForNewRound` sibling and confirm the new mode routes through all of them.
- [ ] Case/format mismatch on lookups: `findAllWords` returns lowercase — compare `word.toLowerCase()`, never `.toUpperCase()` against a lowercase set.
- [ ] **"Bounded per language" ≠ affordable:** a module cache keyed by language × 6 languages × several copies (Express `Dictionary`, Next `sharedWordSets`, route-local Sets/arrays, tries) is bounded yet OOM'd prod (2026-10-10: object tries alone 369MB, ru 125MB, vs 1536MB cap; heap bursts tracked MP game starts). Measure post-GC cost of ALL languages loaded before adding a per-language cache; prefer a sorted array sharing the Set's strings over object graphs. See `prod-oom-solver-trie-residency-2026-10-11`.

## Class 3 — Asymmetric paths (two routes that should behave identically, don't)

**Smell:** two entry points reach the same outcome but emit different payloads / run different setup. One path is the "happy" one everyone tests; the sibling silently diverges.

**Incidents (≥4):** reconnect — `join` emitted `startGame`+`updateLeaderboard`, but `requestGameState` fallback emitted `startGame` only → score froze at 0; nightly gate — `next build` path vs `tsc --noEmit` path (18× slower, wedges); server-vs-client score (client shows combo *multiplier*, server credits additive bonus — still OPEN).

- [ ] Two code paths to the same state? Diff their payloads field-by-field. Carry shared data (e.g. `leaderboard[]`) INSIDE the common payload so both paths restore it atomically.
- [ ] Client and server computing the "same" number independently → they WILL drift. One side is the source of truth; the other displays it.
- [ ] **On-screen hints are a contract:** a hint that names a gesture ("double-tap to submit", "hold to clear") needs a test that performs that gesture on every screen showing the hint. The multiplayer wheel copied the daily wheel's hint but not its double-tap handler, so a second tap deleted the letter and most first rounds ended at 0 words. Share the handler or its constants between sibling modes.

## Class 4 — Silent failure (no-op that emits nothing)

- [ ] **A backend module becomes web code the moment a Next route can reach it.** `backend/**` files run under a loader that accepts `./x.js` relative imports; the Next bundler does not for a chain that is otherwise extensionless. A new module imported from `gameStateManager` (which a cron route reaches) with `.js` suffixes passed `tsc`, lint and every unit suite and failed only `next build` with "Module not found". Match the import style of the file that imports you, and run `npm run build` before the PR whenever a new `backend/modules` file is imported by an existing one.
- [ ] **The schema-drift check reads `.from('<name>')` as a table.** `Array.from` / `Buffer.from` / `storage.from` on a string literal are skipped by `scripts/schema-drift/extractRefs.mjs`; any other `x.from('word')` fails the PR as a missing table. Use spread or add the receiver to that skip list with a test.
