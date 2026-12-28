/**
 * All open rooms, and the people connected to them. It knows nothing about
 * sockets: a "line" is anything that can carry messages to one player. The
 * server plugs sockets in; the offline test page plugs the screen in directly,
 * so both run the very same rooms.
 */
import { dayOf, type DailyBoard, type DailyOwner, type DailyResult, type DailySlot } from './daily';
import { Lexicon } from './globe/lexicon';
import type { GlobeWords } from './globe/types';
import type { IsWord } from './letters';
import { Room } from './room';
import type { AnswerTally } from './rarest/crowd';
import type { ClueData } from './rarest/types';
import { CODE_RE, type Action, type Fx, type HelloReply, type HelloRequest, type Result, type RoomView, type V2Lang } from './types';

export interface Line {
  view: (view: RoomView) => void;
  fx: (fx: Fx[]) => void;
  /** This player opened the room somewhere else; that screen has the seat now. */
  moved: () => void;
}

export interface HubDeps {
  clues: Record<V2Lang, ClueData[]>;
  globe: Record<V2Lang, GlobeWords>;
  tally: AnswerTally;
  /** Without one there is no daily game. */
  daily?: DailyBoard;
  /** Counts a finished daily for its player's streak, quests and chest. Asked again when it throws. */
  credit?: (slot: DailySlot, owner: DailyOwner, result: DailyResult) => Promise<void>;
  isWord: IsWord;
  rng: () => number;
  now: () => number;
  maxRooms?: number;
  /** Tidy a name before others see it. */
  niceName?: (name: string) => string;
  /** A room threw and was closed. */
  onBroken?: (code: string, err: unknown) => void;
}

interface Session {
  key: string;
  line: Line;
  room: Room | null;
  seat: string;
  mayOpen: () => boolean;
  /** Asked late: a sign-in may be checked while they are already playing. */
  owner: () => DailyOwner;
}

/** No O, I, 0 or 1: codes get read out loud and typed by hand. */
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const TICK_MS = 100;
/** Changes closer together than this travel in one message. */
const FLUSH_MS = 40;

interface Unsaved { tries: number; at: number; write: () => Promise<unknown> }
const SAVE_AGAIN_MS = 10_000;
const SAVE_TRIES = 60;

export class Hub {
  private readonly rooms = new Map<string, Room>();
  private readonly sessions = new Set<Session>();
  /** Whose daily run is in which room. */
  private readonly dailies = new Map<string, string>();
  private readonly slots = new Map<Room, DailySlot>();
  private readonly owners = new Map<Room, DailyOwner>();
  private unsaved: Unsaved[] = [];
  private readonly flushed = new WeakMap<Room, number>();
  /** One per language, made when the first room needs it. */
  private readonly lexicons = new Map<V2Lang, Lexicon>();

  constructor(private readonly deps: HubDeps) {}

  get size(): number {
    return this.rooms.size;
  }

  /** `key` is who this is, and stays the same when they come back. */
  connect(key: string, line: Line, mayOpen: () => boolean = () => true, owner: () => DailyOwner = () => ({})) {
    const me: Session = { key, line, room: null, seat: '', mayOpen, owner };
    this.sessions.add(me);
    return {
      hello: (req: HelloRequest): HelloReply => this.hello(me, req),
      act: (a: Action): Result => this.act(me, a),
      leave: (): void => {
        const { room, seat } = me;
        this.own(me);
        me.room = null;
        if (room) this.leave(room, seat);
      },
      /** The line broke; the seat waits. */
      close: (): void => {
        this.own(me);
        this.sessions.delete(me);
        me.room?.gone(me.seat, this.deps.now());
        if (me.room) this.flush(me.room);
      },
    };
  }

  tick(): void {
    const now = this.deps.now();
    for (const room of this.rooms.values()) {
      try {
        room.tick(now);
        if (this.slots.has(room)) this.count(room);
        if (room.isDead(now)) this.drop(room);
        else this.flush(room);
      } catch (err) {
        this.deps.onBroken?.(room.code, err);
        this.drop(room);
      }
    }
    this.saveAgain(now);
  }

  private leave(room: Room, seat: string): void {
    if (this.slots.has(room)) this.count(room, true);
    room.leave(seat, this.deps.now());
    if (room.isDeserted()) this.drop(room);
    else this.flush(room);
  }

  private drop(room: Room): void {
    this.rooms.delete(room.code);
    if (!this.slots.has(room)) return;
    try {
      this.count(room, true);
    } catch (err) {
      this.deps.onBroken?.(room.code, err);
    }
    for (const [who, code] of this.dailies) if (code === room.code) this.dailies.delete(who);
    this.slots.delete(room);
    this.owners.delete(room);
  }

  /** Write a finished daily down and show where it landed. */
  private count(room: Room, closing = false): void {
    const slot = this.slots.get(room)!;
    const done = room.takeDaily(closing);
    if (!done) return;
    const { key, ...result } = done;
    const { words: _words, longest: _longest, won: _won, ...entry } = result;
    this.save({ tries: 0, at: 0, write: () => {
      const saved = this.deps.daily!.record(slot, key, entry);
      this.standing(room, saved);
      return saved;
    } });
    for (const s of this.sessions) if (s.room === room) this.own(s);
    const owner = this.owners.get(room);
    if (this.deps.credit && (owner?.user || owner?.guest)) this.save({ tries: 0, at: 0, write: () => this.deps.credit!(slot, owner, result) });
  }

  /** Remember who plays a daily: they may be gone by the time it counts. */
  private own(s: Session): void {
    if (!s.room || !this.slots.has(s.room)) return;
    const now = s.owner();
    if (now.user || !this.owners.get(s.room)?.user) this.owners.set(s.room, now);
  }

  private save(s: Unsaved): void {
    s.write().catch(() => { if (s.tries < SAVE_TRIES) this.unsaved.push({ ...s, tries: s.tries + 1, at: this.deps.now() + SAVE_AGAIN_MS }); });
  }

  /** A score is somebody's only try of the day: keep trying while the board is away. */
  private saveAgain(now: number): void {
    const due = this.unsaved.filter((s) => s.at <= now);
    if (!due.length) return;
    this.unsaved = this.unsaved.filter((s) => s.at > now);
    for (const s of due) this.save(s);
  }

  private standing(room: Room, asked: ReturnType<DailyBoard['load']>): void {
    asked.then((s) => room.setDaily(s), (err) => {
      room.setDaily(null);
      this.deps.onBroken?.(room.code, err);
    }).then(() => { if (this.rooms.has(room.code)) this.flush(room); }).catch((err) => this.deps.onBroken?.(room.code, err));
  }

  private openDaily(me: Session, req: HelloRequest, now: number): Room | null {
    const slot: DailySlot = { day: dayOf(now), lang: req.lang, game: req.daily! };
    const who = `${slot.lang}:${slot.game}:${me.key}`;
    const mine = this.rooms.get(this.dailies.get(who) ?? '');
    // A run that began before midnight is finished as that day's.
    if (mine && (mine.midGame() || this.slots.get(mine)?.day === slot.day)) return mine;
    if (!this.deps.daily || !me.mayOpen() || !this.makeRoom()) return null;
    // Not a code anybody can type, so nobody walks in.
    const room = this.open(`~${this.freeCode()}`, req.lang, now, slot);
    this.dailies.set(who, room.code);
    this.slots.set(room, slot);
    this.standing(room, this.deps.daily.load(slot, me.key));
    return room;
  }

  private open(code: string, lang: V2Lang, now: number, daily?: DailySlot): Room {
    const room = new Room({ ...this.deps, code, lang, clues: this.deps.clues[lang], lexicon: this.lexicon(lang), now, daily });
    this.rooms.set(code, room);
    return room;
  }

  /** Is there room for one more? At the limit, one that nobody is in makes way. */
  private makeRoom(): boolean {
    if (this.rooms.size < (this.deps.maxRooms ?? 500)) return true;
    const empty = [...this.rooms.values()].filter((r) => r.people === 0);
    // Somebody may be coming back to a paused daily, so those go last.
    const out = empty.find((r) => !this.slots.has(r) || !r.midGame()) ?? empty[0];
    if (out) this.drop(out);
    return !!out;
  }

  private hello(me: Session, req: HelloRequest): HelloReply {
    const now = this.deps.now();
    const code = !req.daily && CODE_RE.test(req.code ?? '') ? req.code! : '';
    let room = req.daily ? this.openDaily(me, req, now) ?? undefined : code ? this.rooms.get(code) : undefined;
    const reopened = !!code && !room;
    if (!room) {
      if (req.daily || !me.mayOpen() || !this.makeRoom()) return { ok: false, why: 'busy' };
      // A code nobody is in any more opens again under the same code, so an old link always leads to a game.
      room = this.open(code || this.freeCode(), req.lang, now);
    }
    const name = this.deps.niceName ? this.deps.niceName(req.name) : req.name;
    const seat = room.join(me.key, { name, look: req.look }, now);
    if (!seat) return { ok: false, why: 'full' };

    if (me.room && me.room !== room) {
      this.leave(me.room, me.seat);
    }
    for (const other of this.sessions) {
      if (other !== me && other.key === me.key && other.room === room) {
        other.room = null;
        other.line.moved();
      }
    }
    me.room = room;
    me.seat = seat;
    this.flush(room);
    return { ok: true, view: room.view(seat, now), reopened };
  }

  private act(me: Session, a: Action): Result {
    if (!me.room) return { ok: false, why: 'gone' };
    const action = a.t === 'name' && this.deps.niceName ? { ...a, name: this.deps.niceName(a.name) } : a;
    const now = this.deps.now();
    const result = me.room.act(me.seat, action, now);
    // The next tick takes along what is held back here.
    if (now - (this.flushed.get(me.room) ?? -Infinity) >= FLUSH_MS) this.flush(me.room);
    return result;
  }

  private flush(room: Room): void {
    const changed = room.takeChanged();
    const fx = room.takeFx();
    if (!changed && !fx.length) return;
    const now = this.deps.now();
    this.flushed.set(room, now);
    for (const s of this.sessions) {
      if (s.room !== room) continue;
      // What happened first, then how things stand: a screen can start the hop before the letter is gone.
      if (fx.length) s.line.fx(fx);
      if (changed) s.line.view(room.view(s.seat, now));
    }
  }

  private lexicon(lang: V2Lang): Lexicon {
    let l = this.lexicons.get(lang);
    if (!l) this.lexicons.set(lang, (l = new Lexicon(this.deps.globe[lang].words)));
    return l;
  }

  private freeCode(): string {
    for (;;) {
      let code = '';
      for (let i = 0; i < 4; i++) code += LETTERS[Math.floor(this.deps.rng() * LETTERS.length)];
      if (!this.rooms.has(code)) return code;
    }
  }
}
