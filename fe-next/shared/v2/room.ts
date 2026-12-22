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
import { ANSWER_MS, MAX_BOTS } from './timing';
import { RarestGame, CLUE_MS, ROUNDS, STANDINGS_MS, type RarestDeps } from './rarest/game';
import { PERSONAS, planBot, type BotPlan, type Persona } from './rarest/bots';
import { cleanLook, cleanName } from './people';
import { Warm, clampToFloor, spotFor, FLOOR } from './warm';
import {
  EMOTES, LOOK_COLORS, MAX_SEATS,
  type Action, type Fx, type Look, type PhaseName, type PhaseView, type Result, type RoomView, type SeatView, type V2Lang,
} from './types';

export const COUNTDOWN_MS = 3200;
/** Once one person is ready, the others get this long before the game starts anyway. */
export const NUDGE_MS = 15_000;
/** All answers in: a breath before the reveal. */
const HURRY_MS = 900;
const REVEAL_TAIL_MS = 1600;
const FINALE_MS = 75_000;
const LOBBY_GONE_MS = 25_000;
export const EMPTY_ROOM_MS = 3 * 60_000;
export const DEFAULT_BOTS = 3;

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
  plan: BotPlan | null;
  nextWanderAt: number;
}

export interface RoomDeps extends RarestDeps {
  code: string;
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
  private game: RarestGame | null = null;
  private recent = new Set<string>();
  private fx: Fx[] = [];
  private changed = true;
  private seatNo = 0;
  private emptySince: number;

  constructor(private readonly deps: RoomDeps) {
    this.code = deps.code;
    this.lang = deps.lang;
    this.warm = new Warm(deps.lang, deps.rng);
    this.phase = { name: 'lobby', startedAt: deps.now, endsAt: null, round: 0, rounds: ROUNDS };
    this.nextBotAt = deps.now + 700;
    this.emptySince = deps.now;
  }

  /* ---------- people ---------- */

  /** Take a seat, or take my old one back. Null when the room is full. */
  join(key: string, who: { name: string; look: Look }, now: number): string | null {
    const old = this.seats.find((s) => s.key === key);
    if (old) {
      old.connected = true;
      old.goneAt = 0;
      this.touch();
      return old.id;
    }
    if (this.seats.length >= MAX_SEATS && !this.dropBot()) return null;
    const seat = this.addSeat(key, cleanName(who.name), cleanLook(who.look), null, now);
    // Each person who joins makes room for one bot fewer, down to none in a full house.
    if (this.isLounge()) this.trimBots();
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
    if (this.phase.name === 'answer') this.hurry(now);
    this.touch();
  }

  /** Left on purpose. */
  leave(id: string, now: number): void {
    const i = this.seats.findIndex((s) => s.id === id);
    if (i < 0) return;
    this.seats.splice(i, 1);
    this.checkStart(now);
    if (this.phase.name === 'answer') this.hurry(now);
    this.touch();
  }

  get people(): number {
    return this.seats.filter((s) => !s.bot && s.connected).length;
  }

  isDead(now: number): boolean {
    return this.people === 0 && now - this.emptySince > EMPTY_ROOM_MS;
  }

  /* ---------- what people do ---------- */

  act(id: string, a: Action, now: number): Result {
    const seat = this.find(id);
    if (!seat) return { ok: false, why: 'gone' };
    switch (a.t) {
      case 'ready':
        if (!this.isLounge()) return { ok: false, why: 'not-now' };
        seat.ready = a.on;
        this.checkStart(now);
        return this.done();
      case 'bots':
        if (!this.isLounge()) return { ok: false, why: 'not-now' };
        this.bots = Math.max(0, Math.min(MAX_BOTS, Math.round(a.n)));
        this.trimBots();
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
        if (!EMOTES.includes(a.e)) return { ok: false, why: 'bad-request' };
        this.fx.push({ k: 'emote', id: seat.id, e: a.e });
        return { ok: true };
      case 'typing':
        if (this.phase.name !== 'answer' || seat.waiting || this.game?.hasAnswered(seat.id)) return { ok: false, why: 'not-now' };
        this.setTyping(seat, Math.max(0, Math.min(20, Math.round(a.n))));
        return { ok: true };
      case 'answer': {
        if (this.phase.name !== 'answer' || seat.waiting || !this.game) return { ok: false, why: 'not-now' };
        const verdict = this.game.answer(seat.id, a.word, now - this.phase.startedAt);
        if (!verdict.ok) return verdict;
        seat.typing = Math.min(20, a.word.length);
        this.hurry(now);
        return this.done();
      }
      default:
        return { ok: false, why: 'bad-request' };
    }
  }

  private grab(seat: Seat, letter: number, now: number): Result {
    if (!this.isLounge()) return { ok: false, why: 'not-now' };
    const got = this.warm.grab(letter, seat.from, seat, now);
    if (!got) return { ok: false, why: 'not-now' };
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

  private setTyping(seat: Seat, n: number): void {
    if (seat.typing === n) return;
    seat.typing = n;
    this.fx.push({ k: 'typing', id: seat.id, n });
  }

  /* ---------- time ---------- */

  tick(now: number): void {
    if (this.people > 0) this.emptySince = now;
    this.sweep(now);
    this.runBots(now);
    if (this.isLounge()) {
      if (this.warm.tick(now)) this.touch();
      if (this.startsAt !== null && now >= this.startsAt) this.begin(now);
    }
    // More than one phase can be over after a stall; catch up one by one.
    for (let i = 0; i < 4 && this.phase.endsAt !== null && now >= this.phase.endsAt; i++) this.advance(now);
  }

  private advance(now: number): void {
    const game = this.game;
    switch (this.phase.name) {
      case 'countdown':
        return this.startRound(now);
      case 'clue':
        for (const s of this.seats) {
          s.plan = s.bot && !s.waiting ? planBot(s.bot, game!.roundCrowd, ANSWER_MS, this.deps.rng) : null;
        }
        return this.go('answer', now, ANSWER_MS);
      case 'answer': {
        const playing = this.seats.filter((s) => !s.waiting);
        const reveal = game!.closeRound(playing.map((s) => s.id), new Set(playing.filter((s) => !s.bot).map((s) => s.id)));
        for (const row of reveal.rows) {
          const seat = this.find(row.seat);
          if (seat) seat.score += row.points;
        }
        game!.noteRanks(this.ranking());
        return this.go('reveal', now, reveal.length + REVEAL_TAIL_MS);
      }
      case 'reveal':
        return game!.isLastRound ? this.finish(now) : this.go('standings', now, STANDINGS_MS);
      case 'standings':
        return this.startRound(now);
      case 'finale':
        for (const s of this.seats) s.score = 0;
        this.game = null;
        return this.go('lobby', now, null);
      default:
    }
  }

  private begin(now: number): void {
    this.startsAt = null;
    for (const s of this.seats) {
      s.score = 0;
      s.ready = false;
      s.typing = 0;
      s.waiting = false;
    }
    this.game = new RarestGame(this.deps, this.recent);
    this.recent = new Set(this.game.rounds.map((c) => c.id));
    this.go('countdown', now, COUNTDOWN_MS);
  }

  private startRound(now: number): void {
    this.game!.nextRound();
    for (const s of this.seats) {
      s.waiting = false;
      s.typing = 0;
      s.plan = null;
    }
    const round = this.phase.name === 'countdown' ? 1 : this.phase.round + 1;
    this.go('clue', now, CLUE_MS, round);
  }

  private finish(now: number): void {
    const order = this.ranking();
    this.game!.finish(order);
    const top = this.find(order[0]);
    if (top && top.score > 0) top.wins++;
    // Everybody lands back on the floor, ready to run about while they decide on a rematch.
    this.seats.forEach((s, i) => Object.assign(s, spotFor(i), { from: spotFor(i), ready: false, typing: 0, waiting: false }));
    this.dropAbsent(now, 0);
    this.trimBots();
    this.go('finale', now, FINALE_MS);
  }

  private go(name: PhaseName, now: number, ms: number | null, round = this.phase.round): void {
    const inGame = name !== 'lobby' && name !== 'finale' && name !== 'countdown';
    this.phase = { name, startedAt: now, endsAt: ms === null ? null : now + ms, round: inGame ? round : 0, rounds: ROUNDS };
    this.touch();
  }

  /** Everybody who can answer has: do not make them watch the clock. */
  private hurry(now: number): void {
    const game = this.game!;
    const open = this.seats.some((s) => !s.waiting && !game.hasAnswered(s.id) && (s.bot ? s.plan !== null && s.plan.word !== '' : s.connected));
    if (!open && this.phase.endsAt !== null) this.phase = { ...this.phase, endsAt: Math.min(this.phase.endsAt, now + HURRY_MS) };
  }

  /** The lobby and the finale work alike: people wander, get ready and start. */
  private isLounge(): boolean {
    return this.phase.name === 'lobby' || this.phase.name === 'finale';
  }

  private checkStart(now: number): void {
    if (!this.isLounge()) return;
    const here = this.seats.filter((s) => !s.bot && s.connected);
    const ready = here.filter((s) => s.ready).length;
    if (ready === 0) this.startsAt = null;
    else if (ready === here.length) this.startsAt = now + 400;
    else this.startsAt = Math.min(this.startsAt ?? Infinity, now + NUDGE_MS);
  }

  private sweep(now: number): void {
    if (this.phase.name === 'lobby') this.dropAbsent(now, LOBBY_GONE_MS);
  }

  private dropAbsent(now: number, after: number): void {
    // The last person keeps the seat until the room itself goes, so a phone that slept finds everything as it was.
    if (this.people === 0) return;
    for (let i = this.seats.length - 1; i >= 0; i--) {
      const s = this.seats[i];
      if (!s.bot && !s.connected && now - s.goneAt >= after) {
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
    if (this.phase.name !== 'answer') return;
    const t = now - this.phase.startedAt;
    for (const s of this.botSeats()) {
      const plan = s.plan;
      if (!plan || this.game!.hasAnswered(s.id)) continue;
      const typed = plan.typing.filter((e) => e.at <= t);
      if (typed.length) this.setTyping(s, typed[typed.length - 1].n);
      if (t >= plan.lockAt && this.game!.answer(s.id, plan.word, plan.lockAt).ok) {
        s.typing = plan.word.length;
        this.hurry(now);
        this.touch();
      }
    }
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

  private dropBot(): boolean {
    const bots = this.botSeats();
    const last = bots[bots.length - 1];
    if (!last || !this.isLounge()) return false;
    this.seats.splice(this.seats.indexOf(last), 1);
    this.touch();
    return true;
  }

  private trimBots(): void {
    while (this.botSeats().length > this.wantedBots() && this.dropBot());
  }

  /* ---------- seats ---------- */

  private addSeat(key: string, name: string, look: Look, bot: Persona | null, now: number): Seat {
    const lounge = this.isLounge();
    const seat: Seat = {
      id: `s${++this.seatNo}`, key, name: '', look, bot, connected: true, goneAt: 0, ready: false,
      score: 0, wins: 0, waiting: !lounge && this.phase.name !== 'countdown', typing: 0,
      ...spotFor(this.seats.length), from: spotFor(this.seats.length), plan: null, nextWanderAt: now,
    };
    seat.name = this.freeName(name, seat);
    seat.look = this.freeColor(look, seat);
    this.seats.push(seat);
    this.fx.push({ k: 'drop', id: seat.id });
    if (!bot) this.checkStart(now);
    this.touch();
    return seat;
  }

  /** Two people called Noa become Noa and Noa 2, so nobody mixes them up on the board. */
  private freeName(name: string, me: Seat): string {
    const taken = new Set(this.seats.filter((s) => s !== me).map((s) => s.name));
    if (!taken.has(name)) return name;
    for (let i = 2; ; i++) if (!taken.has(`${name} ${i}`)) return `${name} ${i}`;
  }

  /** Eight colours, eight seats: a newcomer gets a free one if theirs is taken. */
  private freeColor(look: Look, me: Seat): Look {
    const taken = new Set(this.seats.filter((s) => s !== me).map((s) => s.look.color));
    for (let i = 0; i < LOOK_COLORS; i++) {
      const color = (look.color + i) % LOOK_COLORS;
      if (!taken.has(color)) return { ...look, color };
    }
    return look;
  }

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
    const { name } = this.phase;
    const lounge = this.isLounge();
    const show = name === 'countdown' || name === 'lobby' ? null : name;
    return {
      code: this.code,
      lang: this.lang,
      game: 'rarest',
      you: id,
      now,
      phase: this.phase,
      seats: this.seats.map((s): SeatView => ({
        id: s.id, name: s.name, look: s.look, bot: !!s.bot, connected: s.connected, ready: s.ready, score: s.score, wins: s.wins,
        waiting: s.waiting, typing: s.typing, locked: name === 'answer' && !!this.game?.hasAnswered(s.id), x: s.x, z: s.z,
      })),
      bots: this.bots,
      startsAt: lounge ? this.startsAt : null,
      warm: lounge ? { ...this.warm.view, got: [...this.warm.view.got], letters: [...this.warm.view.letters] } : null,
      rarest: this.game && show ? this.game.view(id, show) : null,
    };
  }
}
