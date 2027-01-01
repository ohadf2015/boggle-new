/**
 * One LexiClash v2 room, from the first person in the lobby to the tenth rematch.
 *
 * Built around what loses players in the old rooms:
 *  - Nobody hosts. A room cannot close on people because one of them left.
 *  - Bots hop in by themselves, so there is never an empty lobby to wait in.
 *  - The end of a game is already the next lobby: one tap and it starts again.
 *  - People who drop out keep their seat and score, and come back to the same view.
 *
 * Pure logic: no sockets, no timers, no clock of its own. `now` always comes in.
 */
import { DAILY_GONE_MS, DAILY_WAVES, seeded, slotKey, type DailyResult, type DailySlot, type DailyStanding } from './daily';
import { OPEN_PHASES, START, type GameDeps } from './games';
import { cleanLook, cleanName, freeColor, freeName } from './people';
import { PERSONAS, type Persona } from './personas';
import { PRANKS, newPrank, type Prank, type PrankView } from './prank';
import { RarestFlow } from './rarest/flow';
import { no, type Game, type Table } from './rules';
import { MAX_BOTS } from './timing';
import { Warm, clampToFloor, spotFor, FLOOR } from './warm';
import {
  EMOTES, GAMES, MAX_SEATS,
  type Action, type DailyView, type Fx, type GameId, type Look, type PhaseName, type PhaseView, type Result, type RoomView, type SeatView, type V2Lang,
} from './types';

/** Once one person is ready, the others get this long before the game starts anyway. */
export const NUDGE_MS = 15_000;
const FINALE_MS = 75_000;
const LOUNGE_GONE_MS = 25_000;
export const EMPTY_ROOM_MS = 3 * 60_000;
export const DEFAULT_BOTS = 3;
const NO_GAME = { rarest: null, globe: null, blast: null, classic: null, hunt: null };

interface Seat {
  id: string;
  /** Private: proves this seat is mine when I come back. Never sent out. */
  key: string;
  name: string;
  look: Look;
  bot: Persona | null;
  connected: boolean;
  goneAt: number;
  ready: boolean;
  score: number;
  wins: number;
  waiting: boolean;
  typing: number;
  x: number;
  z: number;
  /** Where the last walk began. */
  from: { x: number; z: number };
  nextWanderAt: number;
}

export interface RoomDeps extends GameDeps {
  code: string;
  daily?: DailySlot;
  now: number;
}

export class Room {
  readonly code: string;
  readonly lang: V2Lang;
  private readonly seats: Seat[] = [];
  private phase: PhaseView;
  private bots = DEFAULT_BOTS;
  private nextBotAt: number;
  private startsAt: number | null = null;
  private readonly warm: Warm;
  private game: Game | null = null;
  private playing: GameId = 'rarest';
  private chosen: GameId = 'rarest';
  private prank: PrankView | null = null;
  private readonly table: Table;
  private recent = new Set<string>();
  private fx: Fx[] = [];
  private changed = true;
  private seatNo = 0;
  private emptySince: number;
  private readonly play: GameDeps;
  private daily: DailyView | null = null;
  private counted = false;

  constructor(private readonly deps: RoomDeps) {
    this.code = deps.code;
    this.lang = deps.lang;
    this.play = deps;
    if (deps.daily) {
      const { day, game } = deps.daily;
      // The numbers behind the rarity stay put for the day, so early and late players are scored alike.
      const tally = { get: () => new Map<string, number>(), add: (k: string, w: string) => deps.tally.add(k, w) };
      this.play = { ...deps, rng: seeded(slotKey(deps.daily)), tally, waves: DAILY_WAVES };
      this.daily = { day, game, state: 'loading', mine: null, of: 0, top: [] };
      this.chosen = game;
      this.bots = 0;
    }
    this.warm = new Warm(deps.lang, deps.rng);
    this.phase = { name: 'lobby', startedAt: deps.now, endsAt: null, round: 0, rounds: 0 };
    this.table = {
      lang: deps.lang,
      rng: this.play.rng,
      players: () => this.seats.filter((s) => !s.waiting),
      fx: (f) => this.fx.push(f),
      typing: (id, n) => this.setTyping(id, n),
      touch: () => this.touch(),
      endBy: (at) => {
        if (this.phase.endsAt !== null) this.phase = { ...this.phase, endsAt: Math.min(this.phase.endsAt, at) };
      },
    };
    this.nextBotAt = deps.now + 700;
    this.emptySince = deps.now;
  }

  /* ---------- people ---------- */

  /** Take a seat, or take my old one back. Null when the room is full. */
  join(key: string, who: { name: string; look: Look }, now: number): string | null {
    const old = this.seats.find((s) => s.key === key);
    if (old) {
      if (this.daily && old.goneAt) this.resume(now - old.goneAt);
      old.connected = true;
      old.goneAt = 0;
      this.touch();
      return old.id;
    }
    if (this.seats.length >= MAX_SEATS && !this.dropBot(now)) return null;
    const seat = this.addSeat(key, cleanName(who.name), cleanLook(who.look), null, now);
    // Each person who joins makes room for one bot fewer, down to none in a full house.
    if (this.isLounge()) this.trimBots(now);
    return seat.id;
  }

  /** The connection went away. The seat stays. */
  gone(id: string, now: number): void {
    const seat = this.find(id);
    if (!seat || seat.bot) return;
    seat.connected = false;
    seat.goneAt = now;
    seat.ready = false;
    seat.typing = 0;
    this.checkStart(now);
    if (this.midGame() && !this.daily) this.game!.missing(seat, false, this.phase, now);
    this.touch();
  }

  private resume(away: number): void {
    const { startedAt, endsAt } = this.phase;
    if (this.midGame()) this.phase = { ...this.phase, startedAt: startedAt + away, endsAt: endsAt === null ? null : endsAt + away };
  }

  /** Left on purpose. */
  leave(id: string, now: number): void {
    const i = this.seats.findIndex((s) => s.id === id);
    if (i < 0) return;
    const [seat] = this.seats.splice(i, 1);
    this.checkStart(now);
    if (this.midGame()) this.game!.missing(seat, true, this.phase, now);
    this.touch();
  }

  get people(): number { return this.seats.filter((s) => !s.bot && s.connected).length; }

  isDead = (now: number): boolean => this.people === 0 && now - this.emptySince > (this.daily ? DAILY_GONE_MS : EMPTY_ROOM_MS);

  /** Everybody left on purpose: nobody is coming back to a seat. */
  isDeserted = (): boolean => this.seats.every((s) => s.bot);

  /* ---------- the daily ---------- */

  setDaily(s: DailyStanding | null): void {
    if (!this.daily) return;
    this.daily = s ? { ...this.daily, ...s, state: 'ok' } : { ...this.daily, state: 'off' };
    this.touch();
  }

  /** The score to write down, once: at the end, or with `closing` whatever they had when they went. */
  takeDaily(closing = false): (DailyResult & { key: string }) | null {
    const over = this.phase.name === 'finale';
    const seat = this.seats[0];
    if (!this.daily || this.counted || this.daily.mine || !seat || !(over || (closing && this.midGame() && (seat.score > 0 || this.phase.round > 1)))) return null;
    this.counted = true;
    const run = this.game?.view(seat.id, this.phase).blast?.run;
    const got = { score: seat.score, wave: run?.wave, waves: run?.waves, stars: run?.stars };
    this.daily = { ...this.daily, mine: { ...got, place: null } };
    this.touch();
    return { key: seat.key, name: seat.name, look: seat.look, ...got, won: run?.state === 'won', ...(this.game?.feats?.(seat.id) ?? { words: 0, longest: 0 }) };
  }

  /* ---------- what people do ---------- */

  act(id: string, a: Action, now: number): Result {
    const seat = this.find(id);
    if (!seat) return no('gone');
    switch (a.t) {
      case 'ready':
        if (!this.isLounge() || (this.daily && (this.counted || this.daily.mine || this.daily.state === 'loading'))) return no('not-now');
        seat.ready = a.on;
        this.checkStart(now);
        return this.done();
      case 'bots':
        if (!this.isLounge() || this.daily) return no('not-now');
        this.bots = Math.max(0, Math.min(MAX_BOTS, Math.round(a.n)));
        this.trimBots(now);
        this.nextBotAt = Math.min(this.nextBotAt, now + 250);
        return this.done();
      case 'look':
        seat.look = this.freeColor(cleanLook(a.look), seat);
        return this.done();
      case 'name':
        seat.name = this.freeName(cleanName(a.name), seat);
        return this.done();
      case 'move':
        this.moveTo(seat, a.x, a.z);
        return { ok: true };
      case 'grab':
        return this.grab(seat, a.id, now);
      case 'emote':
        if (!EMOTES.includes(a.e)) return no('bad-request');
        this.fx.push({ k: 'emote', id: seat.id, e: a.e });
        return { ok: true };
      case 'game':
        if (!this.isLounge() || this.daily) return no('not-now');
        if (!GAMES.includes(a.game)) return no('bad-request');
        this.chosen = a.game;
        return this.done();
      case 'prank':
        if (this.prank?.by !== id || this.prank.kind || !PRANKS.includes(a.kind)) return no('not-now');
        return this.pull(a.kind);
      default:
        return this.midGame() && !seat.waiting ? this.game!.act(seat, a, this.phase, now) : no('not-now');
    }
  }

  private pull(kind: Prank): Result {
    this.prank = { ...this.prank!, kind };
    this.fx.push({ k: 'prank', id: this.prank.by, on: this.prank.on, kind });
    return this.done();
  }

  private grab(seat: Seat, letter: number, now: number): Result {
    if (!this.isLounge()) return no('not-now');
    const got = this.warm.grab(letter, seat.from, seat, now);
    if (!got) return no('not-now');
    this.fx.push({ k: 'grab', id: seat.id, ch: got.ch, slot: got.slot, x: got.x, z: got.z });
    if (got.done) this.fx.push({ k: 'cheer', word: this.warm.view.word });
    return this.done();
  }

  private moveTo(seat: Seat, x: number, z: number): void {
    const p = clampToFloor(x, z);
    seat.from = { x: seat.x, z: seat.z };
    seat.x = p.x;
    seat.z = p.z;
    this.fx.push({ k: 'move', id: seat.id, x: p.x, z: p.z });
  }

  private setTyping(id: string, n: number): void {
    const seat = this.find(id);
    if (!seat || seat.typing === n) return;
    seat.typing = n;
    this.fx.push({ k: 'typing', id: seat.id, n });
  }

  /* ---------- time ---------- */

  tick(now: number): void {
    if (this.people > 0) this.emptySince = now;
    // One player, one try: the clock waits for them.
    else if (this.daily && this.midGame()) return;
    this.sweep(now);
    this.runBots(now);
    if (this.prank && !this.prank.kind && now >= this.prank.until) this.pull(PRANKS[Math.floor(this.deps.rng() * PRANKS.length)]);
    if (this.isLounge()) {
      if (this.warm.tick(now)) this.touch();
      if (this.startsAt !== null && now >= this.startsAt) this.begin(now);
    }
    // More than one phase can be over after a stall; catch up one by one.
    for (let i = 0; i < 4 && this.phase.endsAt !== null && now >= this.phase.endsAt; i++) this.advance(now);
  }

  private advance(now: number): void {
    if (this.phase.name === 'finale') {
      for (const s of this.seats) s.score = 0;
      this.game = null;
      return this.go('lobby', now, null);
    }
    // A game that seats people only between rounds has room for them now.
    if (this.phase.name === 'countdown' || this.phase.name === 'standings') for (const s of this.seats) s.waiting = false;
    const step = this.game!.next(this.phase, now);
    if (!step) return this.finish(now);
    for (const s of this.seats) if (step.round !== this.phase.round) s.typing = 0;
    this.go(step.name, now, step.ms, step.round);
  }

  private begin(now: number): void {
    this.startsAt = null;
    for (const s of this.seats) Object.assign(s, { score: 0, ready: false, typing: 0, waiting: false });
    this.playing = this.chosen;
    this.game = START[this.chosen](this.play, this.table, this.recent);
    if (this.game instanceof RarestFlow) this.recent = this.game.clueIds;
    this.go('countdown', now, this.game.countdownMs);
  }

  private finish(now: number): void {
    const order = this.ranking();
    this.game!.finish(order);
    const best = this.find(order[0])?.score ?? 0;
    if (best > 0) for (const s of this.seats) if (s.score === best) s.wins++;
    this.prank = newPrank(order.map((id) => this.find(id)!), now);
    // Everybody lands back on the floor, ready to run about while they decide on a rematch.
    this.seats.forEach((s, i) => Object.assign(s, spotFor(i), { from: spotFor(i), ready: false, typing: 0, waiting: false }));
    this.trimBots(now);
    this.go('finale', now, FINALE_MS);
  }

  private go(name: PhaseName, now: number, ms: number | null, round = this.phase.round): void {
    const inGame = name !== 'lobby' && name !== 'finale' && name !== 'countdown';
    this.phase = { name, startedAt: now, endsAt: ms === null ? null : now + ms, round: inGame ? round : 0, rounds: this.game?.rounds ?? 0 };
    if (name !== 'finale') this.prank = null;
    this.touch();
  }

  /** The lobby and the finale work alike: people wander, get ready and start. */
  private isLounge(): boolean {
    return this.phase.name === 'lobby' || this.phase.name === 'finale';
  }

  midGame(): boolean {
    return this.game !== null && !this.isLounge();
  }

  private checkStart(now: number): void {
    if (!this.isLounge()) return;
    const here = this.seats.filter((s) => !s.bot && s.connected);
    const ready = here.filter((s) => s.ready).length;
    if (ready === 0) this.startsAt = null;
    else if (ready === here.length) this.startsAt = Math.min(this.startsAt ?? Infinity, now + 400);
    else this.startsAt = Math.min(this.startsAt ?? Infinity, now + NUDGE_MS);
  }

  private sweep(now: number): void {
    if (this.isLounge()) this.dropAbsent(now);
  }

  private dropAbsent(now: number): void {
    // The last person keeps the seat until the room itself goes, so a phone that slept finds everything as it was.
    if (this.people === 0) return;
    for (let i = this.seats.length - 1; i >= 0; i--) {
      const s = this.seats[i];
      if (!s.bot && !s.connected && now - s.goneAt >= LOUNGE_GONE_MS) {
        this.seats.splice(i, 1);
        this.touch();
      }
    }
  }

  /* ---------- bots ---------- */

  private runBots(now: number): void {
    if (this.isLounge()) {
      if (now >= this.nextBotAt && this.people > 0) {
        if (this.botSeats().length < this.wantedBots()) this.addBot(now);
        this.nextBotAt = now + 900 + this.deps.rng() * 900;
      }
      for (const s of this.botSeats()) if (now >= s.nextWanderAt) this.wander(s, now);
      return;
    }
    this.game!.tick(this.phase, now);
  }

  private wander(s: Seat, now: number): void {
    const rng = this.deps.rng;
    const lively = s.bot!.lively;
    s.nextWanderAt = now + 1200 + (1 - lively) * 3500 + rng() * 2600;
    const near = this.warm.view.letters.find((l) => Math.hypot(l.x - s.x, l.z - s.z) < 1.2);
    if (near && rng() < 0.6) {
      this.grab(s, near.id, now);
      return;
    }
    if (rng() < 0.22) {
      this.fx.push({ k: 'emote', id: s.id, e: EMOTES[Math.floor(rng() * EMOTES.length)] });
      return;
    }
    // Bots leave most letters to people: they only sometimes head for one.
    const goal = this.warm.view.letters[Math.floor(rng() * this.warm.view.letters.length)];
    if (goal && rng() < 0.35) this.moveTo(s, goal.x, goal.z);
    else {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * FLOOR;
      this.moveTo(s, Math.cos(a) * r, Math.sin(a) * r);
    }
  }

  private botSeats(): Seat[] {
    return this.seats.filter((s) => s.bot);
  }

  private wantedBots(): number {
    const people = this.seats.length - this.botSeats().length;
    return Math.min(this.bots, MAX_SEATS - people);
  }

  private addBot(now: number): void {
    const used = new Set(this.botSeats().map((s) => s.bot));
    const free = PERSONAS.filter((p) => !used.has(p));
    const p = free[Math.floor(this.deps.rng() * free.length)];
    if (!p) return;
    const seat = this.addSeat(`bot:${++this.seatNo}`, p.name[this.lang], p.look, p, now);
    seat.nextWanderAt = now + 1500 + this.deps.rng() * 1500;
  }

  /** The weakest bot goes, in the middle of a game too: a friend at the door matters more. */
  private dropBot(now: number): boolean {
    const [bot] = this.botSeats().reverse().sort((a, b) => a.score - b.score);
    if (!bot) return false;
    this.leave(bot.id, now);
    return true;
  }

  private trimBots(now: number): void {
    while (this.botSeats().length > this.wantedBots() && this.dropBot(now));
  }

  /* ---------- seats ---------- */

  private addSeat(key: string, name: string, look: Look, bot: Persona | null, now: number): Seat {
    const lounge = this.isLounge();
    const seat: Seat = {
      id: `s${++this.seatNo}`, key, name: '', look, bot, connected: true, goneAt: 0, ready: false,
      score: 0, wins: 0, waiting: !lounge && this.phase.name !== 'countdown' && !(this.game?.dropIn && OPEN_PHASES.has(this.phase.name)), typing: 0,
      ...spotFor(this.seats.length), from: spotFor(this.seats.length), nextWanderAt: now,
    };
    seat.name = this.freeName(name, seat);
    seat.look = this.freeColor(look, seat);
    this.seats.push(seat);
    if (this.midGame() && !seat.waiting) this.game!.joined?.(seat);
    this.fx.push({ k: 'drop', id: seat.id });
    if (!bot) this.checkStart(now);
    this.touch();
    return seat;
  }

  private freeName = (name: string, me: Seat) => freeName(name, this.seats.filter((s) => s !== me));
  private freeColor = (look: Look, me: Seat) => freeColor(look, this.seats.filter((s) => s !== me));

  private find(id: string): Seat | undefined {
    return this.seats.find((s) => s.id === id);
  }

  private ranking(): string[] {
    return [...this.seats].filter((s) => !s.waiting).sort((a, b) => b.score - a.score).map((s) => s.id);
  }

  /* ---------- out ---------- */

  private touch(): void {
    this.changed = true;
  }
  private done(): Result {
    this.touch();
    return { ok: true };
  }

  /** True once after every change that everybody must see. */
  takeChanged(): boolean {
    const c = this.changed;
    this.changed = false;
    return c;
  }
  takeFx(): Fx[] {
    const f = this.fx;
    this.fx = [];
    return f;
  }

  view(id: string, now: number): RoomView {
    const lounge = this.isLounge();
    const shown = this.game?.view(id, this.phase);
    return {
      code: this.code,
      lang: this.lang,
      game: this.game ? this.playing : this.chosen,
      next: this.chosen,
      you: id,
      now,
      phase: this.phase,
      seats: this.seats.map((s): SeatView => ({
        id: s.id, name: s.name, look: s.look, bot: !!s.bot, connected: s.connected, ready: s.ready, score: s.score, wins: s.wins,
        waiting: s.waiting, typing: s.typing, locked: !!this.game?.locked(s.id, this.phase), x: s.x, z: s.z,
      })),
      bots: this.bots,
      startsAt: lounge ? this.startsAt : null,
      warm: lounge ? { ...this.warm.view, got: [...this.warm.view.got], letters: [...this.warm.view.letters] } : null,
      ...NO_GAME,
      ...shown,
      prank: this.prank,
      daily: this.daily,
    };
  }
}
