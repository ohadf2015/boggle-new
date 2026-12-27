/** My finger, or my keyboard, on a board of letters: which blocks it holds and what they spell. */
import { COLS, NEAR, ROWS } from '@/shared/v2/blast/tower';
import { pathFor } from '@/shared/v2/globe/typed';
import { normalizeAnswer } from '@/shared/v2/letters';
import { buzz, sfx } from '../../sound';
import type { BoardKey } from '../../hud/Keys';
import type { Spelling } from '../planet/Finger';

const LONGEST = 9;
const ASK_GAP_MS = 60;
/** Tapped letters nobody follows up let go again. */
const IDLE_MS = 8000;

/** What is on the board now, column by column from the bottom. */
export interface Board { ids: readonly number[]; letters: string; kinds: string }
/** The shape of the board. */
export interface Grid { cols: number; rows: number; near: readonly (readonly number[])[] }
const TOWER: Grid = { cols: COLS, rows: ROWS, near: NEAR };

export interface SwipeHooks {
  onFeel: (ids: number[]) => Promise<boolean>;
  onPop: (ids: number[]) => Promise<string | null>;
  onSpell: (s: Spelling) => void;
  /** I hold the bomb and touched this one. */
  onAim: (seat: string) => void;
}

export class Swipe {
  /** Blocks by id: they may fall while I hold them. */
  path: number[] = [];
  good = false;
  sending = false;
  private board: Board | null = null;
  private pointer: number | null = null;
  private x = 0;
  private y = 0;
  private typed = '';
  /** Letters come one at a time, by tap or by cursor: the word waits until it is sent. */
  private tapping = false;
  private again = false;
  private grown = 0;
  /** Where this press began. Once it moves on, the swipe is its own word, whatever was tapped before. */
  private start = -1;
  private spot = -1;
  private idle: ReturnType<typeof setTimeout> | null = null;
  private asked = 0;
  private lastAsk = 0;
  private late: ReturnType<typeof setTimeout> | null = null;

  /** `at` names the block under a point of the screen, or -1. */
  constructor(private readonly hooks: SwipeHooks, private readonly at: (px: number, py: number, middle: boolean) => number, private readonly changed: (refused?: number[]) => void, private readonly grid: Grid = TOWER) {}

  /** The block under the keyboard cursor, or -1. */
  get cursor(): number {
    return this.board?.ids[this.spot] ?? -1;
  }

  sync(board: Board): void {
    this.board = board;
    // My blocks can only go when my own word took them.
    if (!this.sending && this.path.some((id) => !board.ids.includes(id))) this.drop();
  }

  event(e: PointerEvent): void {
    if (e.type === 'pointerdown') {
      if (this.pointer !== null || this.sending) return;
      this.pointer = e.pointerId;
      (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
      this.typed = '';
      this.spot = -1;
      this.x = e.clientX;
      this.y = e.clientY;
      this.start = this.at(e.clientX, e.clientY, false);
      this.again = this.pick(this.start);
      this.grown = this.path.length;
      return;
    }
    if (e.pointerId !== this.pointer) return;
    if (e.type === 'pointermove') {
      const dx = e.clientX - this.x;
      const dy = e.clientY - this.y;
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 9));
      for (let k = 1; k <= n; k++) this.drag(this.at(this.x + (dx * k) / n, this.y + (dy * k) / n, true));
      this.x = e.clientX;
      this.y = e.clientY;
      return;
    }
    this.pointer = null;
    if (e.type !== 'pointerup') return this.drop();
    if (this.again || this.path.length !== this.grown) return void this.lift();
    this.wait();
  }

  private drag(id: number): void {
    if (this.start >= 0 && id >= 0 && id !== this.start) {
      if (this.tapping) {
        this.path = [this.start];
        this.grown = 1;
        this.again = false;
        this.tapping = false;
      }
      this.start = -1;
    }
    this.touch(id);
  }

  /** One letter by itself. True when it was the last one again, which means: send. */
  private pick(id: number): boolean {
    const last = this.path[this.path.length - 1];
    const place = this.path.indexOf(id);
    if (!this.tapping || id < 0) this.path = [];
    else if (id === last && this.path.length > 1) return true;
    else if (place >= 0) {
      this.path = this.path.slice(0, place + (id === last ? 0 : 1));
      this.show();
      return false;
    }
    const b = this.board;
    if (b && this.path.length && !this.grid.near[b.ids.indexOf(last)]?.includes(b.ids.indexOf(id))) this.path = [];
    this.touch(id);
    if (!this.path.length) this.show();
    return false;
  }

  /** The word stays until it is sent, changed or forgotten. */
  private wait(): void {
    this.tapping = this.path.length > 0;
    if (this.idle) clearTimeout(this.idle);
    this.idle = this.tapping ? setTimeout(() => { if (this.tapping && !this.sending && this.pointer === null) this.drop(); }, IDLE_MS) : null;
    if (this.path.length > 1) this.hooks.onSpell({ letters: this.word(), good: this.good, tap: this.spot < 0 });
  }

  private word(): string {
    const b = this.board;
    return b ? this.path.map((id) => b.letters[b.ids.indexOf(id)] ?? '').join('') : '';
  }

  private touch(id: number): void {
    const b = this.board;
    const last = this.path[this.path.length - 1];
    if (!b || id < 0 || id === last) return;
    if (this.path.length > 1 && id === this.path[this.path.length - 2]) this.path.pop();
    else {
      const i = b.ids.indexOf(id);
      if (i < 0 || b.kinds[i] === 's' || this.path.includes(id) || this.path.length >= LONGEST) return;
      if (this.path.length && !this.grid.near[b.ids.indexOf(last)]?.includes(i)) return;
      this.path.push(id);
    }
    sfx.step(this.path.length - 1);
    buzz(8);
    this.show();
  }

  private show(letters = this.word()): void {
    this.good = false;
    this.changed();
    this.hooks.onSpell({ letters, good: false });
    this.ask(letters);
  }

  private ask(letters: string): void {
    if (this.late) clearTimeout(this.late);
    this.late = null;
    const n = ++this.asked;
    if (this.path.length < 3) return;
    const wait = ASK_GAP_MS - (performance.now() - this.lastAsk);
    if (wait > 0) {
      this.late = setTimeout(() => this.ask(letters), wait);
      return;
    }
    this.lastAsk = performance.now();
    void this.hooks.onFeel([...this.path]).then((good) => {
      if (n !== this.asked || !this.path.length || this.sending) return;
      this.good = good;
      if (good) buzz(14);
      this.changed();
      this.hooks.onSpell({ letters, good, tap: this.tapping && this.spot < 0 });
    });
  }

  private async lift(): Promise<void> {
    const { path } = this;
    const letters = this.word();
    this.asked++;
    this.tapping = false;
    if (path.length < 2) return this.drop();
    this.sending = true;
    const why = await this.hooks.onPop([...path]);
    this.sending = false;
    if (this.path !== path) return;
    this.path = [];
    this.good = false;
    this.changed(why === null ? undefined : path);
    this.hooks.onSpell({ letters, good: why === null, end: why ?? 'ok' });
    if (why !== null) {
      sfx.no();
      buzz(40);
    }
  }

  drop(): void {
    if (this.late) clearTimeout(this.late);
    this.late = null;
    this.asked++;
    this.pointer = null;
    this.typed = '';
    this.tapping = false;
    if (!this.path.length) return;
    this.path = [];
    this.good = false;
    this.changed();
    this.hooks.onSpell({ letters: '', good: false });
  }

  key(k: BoardKey): void {
    const b = this.board;
    if (!b || this.pointer !== null || this.sending) return;
    if (k === 'clear') {
      this.spot = -1;
      this.drop();
      this.changed();
      return this.hooks.onSpell({ letters: '', good: false });
    }
    if (typeof k === 'object' && 'step' in k) {
      const { cols, rows } = this.grid;
      const [x, y] = this.spot < 0 ? [0, 0] : k.step;
      const from = this.spot < 0 ? Math.floor((cols - 1) / 2) * rows + Math.floor(rows / 2) : this.spot;
      const c = Math.min(cols - 1, Math.max(0, Math.floor(from / rows) + x));
      const r = Math.min(rows - 1, Math.max(0, (from % rows) + y));
      this.spot = c * rows + r;
      return this.changed();
    }
    if (typeof k === 'object' && k.letter === ' ') {
      if (this.spot < 0 || this.typed) return;
      if (this.pick(this.cursor)) return void this.lift();
      return this.wait();
    }
    if (k === 'del' && !this.typed && this.path.length) {
      this.path.pop();
      this.show();
      return this.wait();
    }
    if (k === 'go') {
      if (!this.typed) return void (this.path.length > 1 && this.lift());
      const { typed } = this;
      this.typed = '';
      if (this.path.length && this.word() === normalizeAnswer(typed)) return void this.lift();
      this.drop();
      sfx.no();
      return this.hooks.onSpell({ letters: typed, good: false, end: 'apart' });
    }
    this.spot = -1;
    this.tapping = false;
    this.typed = k === 'del' ? this.typed.slice(0, -1) : (this.typed + k.letter.trim()).slice(0, LONGEST);
    // Bombs and gifts are worth a detour.
    const path = pathFor(normalizeAnswer(this.typed), b.letters, (i) => (b.kinds[i] === '.' ? 0 : 1), this.grid.near);
    this.path = (path ?? []).map((i) => b.ids[i]);
    if (k !== 'del') sfx.step(this.typed.length - 1);
    this.show(this.typed);
  }
}
