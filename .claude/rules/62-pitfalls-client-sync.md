---
paths:
  - "fe-next/hooks/**"
  - "fe-next/utils/**"
  - "fe-next/contexts/**"
  - "fe-next/components/multiplayer/**"
  - "fe-next/components/blast/**"
  - "fe-next/host/**"
  - "fe-next/player/**"
---

# Pitfalls: client sync, reconnect, optimistic state

## Class 2 — Stale mutable state across rounds + split reset paths

**Smell:** a long-lived mutable object (bot, room, score map) is reused across rounds/games, and the reset logic has **mode-specific branches** — one branch forgets to reset.

**Incidents (≥5):** blast bots frozen at 0 (classic-only reset path never ran for blast; `bot.score` stale from round N-1), reused score in fresh round (`resetGameForNewRound` zeroed players but not bots).

- [ ] **Per-request state outliving the request (SSR):** client providers/hooks also run during SSR. Any timer they create (TanStack `gcTime`, `setInterval`, debounce) captures that request's AsyncLocalStorage store, and Error stacks chain those stores together → linear heap leak at 0 games (2026-10-10, `QueryProvider` gcTime 5min, ~85KB/render). Guard with `typeof window === 'undefined'`. See `ssr-heap-leak-tanstack-gctime-timers-2026-10-10`.

## Class 3 — Asymmetric paths (two routes that should behave identically, don't)

**Smell:** two entry points reach the same outcome but emit different payloads / run different setup. One path is the "happy" one everyone tests; the sibling silently diverges.

**Incidents (≥4):** reconnect — `join` emitted `startGame`+`updateLeaderboard`, but `requestGameState` fallback emitted `startGame` only → score froze at 0; nightly gate — `next build` path vs `tsc --noEmit` path (18× slower, wedges); server-vs-client score (client shows combo *multiplier*, server credits additive bonus — still OPEN).

- [ ] Reconnect/rehydrate: server in-memory socket→game maps are wiped on restart. Client must re-emit `join` (rebuilds the map), not a lighter `requestX` that gates on `getGameBySocketId` → null no-op.
- [ ] **Optimistic client mutation (Blast pops, local cascades):** every server branch that REJECTS must still reach the client, or the optimistic state stays on screen. Rejections usually emit nothing board-shaped — give the client an ack-or-resync path (unacked after N ms → request the authoritative state) and drop stale acks while a newer optimistic move is in flight. Gate on a pending-ack count, never on two server counters that only look alike.
- [ ] **Callback wrappers drop arguments silently:** a child calling `onX(a, b, c)` through a parent typed `(a, b) => …` compiles and loses `c`. When a child grows an argument, grep every wrapper that forwards it.
- [ ] **Two sockets on one connection:** `socket.connect()` while the handshake is still pending sends a second CONNECT over the same engine connection, so the server holds two sockets for one tab and every reconnect listener re-joins from the new one. Dropping the "old tab" socket then closes the shared connection and kills the live one, so a host can lose the room it just created. Reconnect only through `redialSocket()` (`rawSocketConnect.guard.test.ts` enforces it), and on the server treat a socket on the joiner's own connection as the same tab: park it, never disconnect it.
