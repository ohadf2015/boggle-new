/** My finger on the globe: which tiles it crosses, what they spell, and when it turns the globe instead. */
import * as THREE from 'three';
import { TILES, tileNear } from '@/shared/v2/globe/grid';
import { buzz, sfx } from '../../sound';
import type { Backstage } from '../show';
import type { GlobeHooks } from './GlobeShow';
import type { Planet } from './Planet';

export interface Spelling {
  letters: string;
  /** The room says this is a word. */
  good: boolean;
  /** Set when the finger went up: 'ok', or the reason it did not count. */
  end?: string;
}

const LONGEST = 9;
/** Swiping diagonally, a finger clips the corner of a tile: only the middle counts. */
const NEAR = Math.cos(0.112);
const TRACE_GAP_MS = 70;

interface Turning {
  /** The finger drags the globe, in pixels. */
  turn: (dx: number, dy: number) => void;
  /** The globe follows a swipe that runs over its edge, in radians. */
  roll: (yaw: number, pitch: number) => void;
  changed: () => void;
}

export class Finger {
  path: number[] = [];
  good = false;
  turning = false;
  private readonly down = new Map<number, true>();
  private spelling = false;
  private x = 0;
  private y = 0;
  private letters = '';
  private asked = 0;
  private lastAsk = 0;
  private late: ReturnType<typeof setTimeout> | null = null;
  private sending = false;
  private hint: number[] | null = null;
  private readonly ray = new THREE.Raycaster();
  private readonly ball = new THREE.Sphere();
  private readonly hit = new THREE.Vector3();
  private readonly turnBack = new THREE.Quaternion();

  constructor(private readonly on: Backstage, private readonly planet: Planet, private readonly hooks: GlobeHooks, private readonly globe: Turning) {}

  /* ---------- where is it ---------- */

  /** The tile under a point of the screen, or -1. */
  private tileAt(px: number, py: number, middle: boolean): number {
    const r = this.on.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2), this.on.camera);
    this.ball.set(this.planet.root.position, this.planet.root.scale.x * 1.04);
    if (!this.ray.ray.intersectSphere(this.ball, this.hit)) return -1;
    this.hit.sub(this.planet.root.position).normalize().applyQuaternion(this.turnBack.copy(this.planet.ball.quaternion).invert());
    const i = tileNear(this.hit.toArray());
    return middle && this.planet.at[i].dot(this.hit) < NEAR ? -1 : i;
  }

  event(e: PointerEvent): void {
    if (e.type === 'pointerdown') {
      this.on.canvas.setPointerCapture?.(e.pointerId);
      this.down.set(e.pointerId, true);
      this.x = e.clientX;
      this.y = e.clientY;
      // A second finger means: turn the globe.
      if (this.down.size > 1) {
        this.drop();
        this.turning = true;
        return;
      }
      const i = this.tileAt(e.clientX, e.clientY, false);
      this.turning = i < 0;
      this.spelling = i >= 0 && !this.sending;
      if (this.spelling) this.touch(i);
      return;
    }
    if (!this.down.has(e.pointerId)) return;
    if (e.type === 'pointermove') {
      const dx = e.clientX - this.x;
      const dy = e.clientY - this.y;
      if (this.turning) this.globe.turn(dx / this.down.size, dy / this.down.size);
      else if (this.spelling) {
        // Fast fingers skip pixels: look at the way between, too.
        const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 9));
        for (let k = 1; k <= n; k++) this.touch(this.tileAt(this.x + (dx * k) / n, this.y + (dy * k) / n, true));
      }
      this.x = e.clientX;
      this.y = e.clientY;
      return;
    }
    this.down.delete(e.pointerId);
    if (this.spelling && e.type === 'pointerup') void this.lift();
    else if (this.spelling) this.drop();
    this.spelling = false;
    if (!this.down.size) this.turning = false;
  }

  /* ---------- what it spells ---------- */

  private word(): string {
    return this.path.map((i) => this.letters[i] ?? '').join('');
  }

  private touch(i: number): void {
    const last = this.path[this.path.length - 1];
    if (i < 0 || i === last) return;
    if (this.path.length > 1 && i === this.path[this.path.length - 2]) this.path.pop();
    else if (this.path.includes(i) || (this.path.length && !TILES[last].near.includes(i)) || this.path.length >= LONGEST) return;
    else this.path.push(i);
    sfx.step(this.path.length - 1);
    buzz(8);
    this.good = false;
    this.globe.changed();
    this.hooks.onSpell({ letters: this.word(), good: false });
    this.ask();
  }

  /** Ask the room whether this is a word; it also shows everybody else where my finger is. */
  private ask(): void {
    if (this.late) clearTimeout(this.late);
    const wait = TRACE_GAP_MS - (performance.now() - this.lastAsk);
    if (wait > 0) {
      this.late = setTimeout(() => this.ask(), wait);
      return;
    }
    this.late = null;
    this.lastAsk = performance.now();
    const n = ++this.asked;
    void this.hooks.onTrace([...this.path]).then((good) => {
      if (n !== this.asked || !this.path.length || this.sending) return;
      this.good = good;
      if (good) buzz(14);
      this.globe.changed();
      this.hooks.onSpell({ letters: this.word(), good });
    });
  }

  private async lift(): Promise<void> {
    const path = this.path;
    const letters = this.word();
    if (this.late) clearTimeout(this.late);
    this.late = null;
    this.asked++;
    if (path.length < 2) return this.drop();
    this.sending = true;
    const why = await this.hooks.onSwipe([...path]);
    this.sending = false;
    // Somebody may have dropped us out of the game while the answer was on its way.
    if (this.path !== path) return;
    this.path = [];
    this.good = false;
    this.globe.changed();
    this.hooks.onSpell({ letters, good: why === null, end: why ?? 'ok' });
    if (why !== null) {
      sfx.no();
      buzz(40);
    }
  }

  /** Let go without a word. */
  drop(end?: string): void {
    if (this.late) clearTimeout(this.late);
    this.late = null;
    this.asked++;
    this.spelling = false;
    if (!this.path.length) return;
    const letters = this.word();
    this.path = [];
    this.good = false;
    void this.hooks.onTrace([]);
    this.globe.changed();
    this.hooks.onSpell({ letters: end ? letters : '', good: false, end });
  }

  /** Somebody else took land; if my finger is on it, the letters are gone. */
  robbed(tiles: number[]): void {
    if (!this.sending && this.path.some((i) => tiles.includes(i) )) this.drop('late');
  }

  check(letters: string, hint: number[] | null): void {
    this.letters = letters;
    this.hint = hint;
  }

  tick(dt: number, t: number): void {
    // A nudge breathes until somebody touches the globe.
    if (this.hint && !this.path.length) {
      const beat = (t * 1.6) % (this.hint.length + 3);
      this.hint.forEach((i, k) => { if (Math.abs(beat - k) < dt * 1.6) this.planet.faces[i].v += 1.5, (this.planet.faces[i].awake = true); });
    }
    if (!this.spelling || !this.path.length) return;
    // The globe rolls along when the finger nears its edge.
    const r = this.on.canvas.getBoundingClientRect();
    const c = this.hit.copy(this.planet.root.position).project(this.on.camera);
    const cx = ((c.x + 1) / 2) * r.width + r.left;
    const cy = ((1 - c.y) / 2) * r.height + r.top;
    const half = this.planet.root.scale.x / (Math.tan(THREE.MathUtils.degToRad(this.on.camera.fov / 2)) * this.on.camera.position.distanceTo(this.planet.root.position)) * (r.height / 2);
    const ex = (this.x - cx) / half;
    const ey = (this.y - cy) / half;
    const d = Math.hypot(ex, ey);
    if (d < 0.6) return;
    const s = (Math.min(d, 1) - 0.6) * 2.1 * dt;
    this.globe.roll(-(ex / d) * s, -(ey / d) * s);
    this.touch(this.tileAt(this.x, this.y, true));
  }
}
