/**
 * All open rooms, and the people connected to them. It knows nothing about
 * sockets: a "line" is anything that can carry messages to one player. The
 * server plugs sockets in; the offline test page plugs the screen in directly,
 * so both run the very same rooms.
 */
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
}

/** No O, I, 0 or 1: codes get read out loud and typed by hand. */
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const TICK_MS = 100;
/** Changes closer together than this travel in one message. */
const FLUSH_MS = 40;

export class Hub {
  private readonly rooms = new Map<string, Room>();
  private readonly sessions = new Set<Session>();
  private readonly flushed = new WeakMap<Room, number>();
  /** One per language, made when the first room needs it. */
  private readonly lexicons = new Map<V2Lang, Lexicon>();

  constructor(private readonly deps: HubDeps) {}

  get size(): number {
    return this.rooms.size;
  }

  /** `key` is who this is, and stays the same when they come back. */
  connect(key: string, line: Line, mayOpen: () => boolean = () => true) {
    const me: Session = { key, line, room: null, seat: '', mayOpen };
    this.sessions.add(me);
    return {
      hello: (req: HelloRequest): HelloReply => this.hello(me, req),
      act: (a: Action): Result => this.act(me, a),
      leave: (): void => {
        const { room, seat } = me;
        me.room = null;
        if (room) this.leave(room, seat);
      },
      /** The line broke; the seat waits. */
      close: (): void => {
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
        if (room.isDead(now)) this.rooms.delete(room.code);
        else this.flush(room);
      } catch (err) {
        this.rooms.delete(room.code);
        this.deps.onBroken?.(room.code, err);
      }
    }
  }

  private leave(room: Room, seat: string): void {
    room.leave(seat, this.deps.now());
    if (room.isDeserted()) this.rooms.delete(room.code);
    else this.flush(room);
  }

  /** Is there room for one more? At the limit, one that nobody is in makes way. */
  private makeRoom(): boolean {
    if (this.rooms.size < (this.deps.maxRooms ?? 500)) return true;
    for (const r of this.rooms.values()) if (r.people === 0) return this.rooms.delete(r.code);
    return false;
  }

  private hello(me: Session, req: HelloRequest): HelloReply {
    const now = this.deps.now();
    const code = CODE_RE.test(req.code ?? '') ? req.code! : '';
    let room = code ? this.rooms.get(code) : undefined;
    const reopened = !!code && !room;
    if (!room) {
      if (!me.mayOpen() || !this.makeRoom()) return { ok: false, why: 'busy' };
      // A code nobody is in any more opens again under the same code, so an old link always leads to a game.
      room = new Room({ ...this.deps, code: code || this.freeCode(), lang: req.lang, clues: this.deps.clues[req.lang], lexicon: this.lexicon(req.lang), now });
      this.rooms.set(room.code, room);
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
