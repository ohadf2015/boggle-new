/** The blocks of one tower: they drop in, land with a squash, light up under a finger and burst. A handful of draw calls for all of them. */
import * as THREE from 'three';
import { CELLS, COLS, ROWS } from '@/shared/v2/blast/tower';
import type { BlastView } from '@/shared/v2/blast/types';
import { INK, clamp, ease, growing, rand, type Bits, type Kit } from '../kit';
import { Glyphs } from '../glyphs';
import { Links } from '../links';
import { Booms } from './Booms';

/** Size of one block with its gap, in stage units. */
export const STEP = 0.78;
const SIZE = 0.7;
const DEPTH = 0.62;
/** Falling and bursting blocks can outnumber the places. */
const MOST = CELLS * 2;
/** A calm wall, and the blocks that do something stand out of it from across the room. None is the colour of a finger or of a word. */
const COLORS: Record<string, string> = { '.': '#fff3da', b: '#ff9a3d', g: '#ff8fd0', d: '#b79bff', s: '#6f7690' };
const PICKED = '#2fe0f5';
const WORD = '#bfff00';
const WRONG = '#ff5a6e';
/** While I spell, blocks I cannot go to next step back. */
const FAR = Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, new THREE.Color(c).lerp(new THREE.Color('#41338a'), 0.62)]));

interface Body {
  id: number;
  ch: string;
  kind: string;
  c: number;
  /** Height in rows: where it is and where it belongs. */
  y: number;
  to: number;
  v: number;
  /** It hangs in the air until the burst below is over. */
  fallAt: number;
  popAt: number;
  squash: number;
  held: 0 | 1 | 2;
  lift: number;
  /** Pushed aside by a burst next door, on a spring. */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  hopAt: number;
  noAt: number;
  big: number;
  color: THREE.Color;
}

export const colX = (c: number) => (c - (COLS - 1) / 2) * STEP;
export const rowY = (r: number) => (r + 0.5) * STEP;

export class Blocks {
  readonly root = new THREE.Group();
  readonly bodies = new Map<number, Body>();
  private readonly solid: THREE.InstancedMesh;
  private readonly edge: THREE.InstancedMesh;
  private readonly letters: Glyphs;
  private readonly links: Links;
  readonly booms: Booms;
  private cursor = -1;
  private readonly fuses: THREE.Group[];
  private readonly bows: THREE.Group[];
  private readonly grumps: THREE.Mesh[];
  private readonly gems: THREE.Group[];
  private readonly o = new THREE.Object3D();
  private readonly own: { dispose(): void }[];
  private t = 0;

  constructor(private readonly kit: Kit, private readonly bits: Bits, private readonly sound: { land: (hard: boolean) => void; burst: (n: number) => void }) {
    const box = kit.box(SIZE, SIZE, DEPTH, 0.15, 6);
    this.solid = new THREE.InstancedMesh(box, kit.toon('#ffffff'), MOST);
    const line = growing(INK, 0.045);
    this.edge = new THREE.InstancedMesh(box, line, MOST);
    this.letters = new Glyphs(kit, MOST, 0.66);
    this.links = new Links(kit);
    this.booms = new Booms(kit);
    for (const m of [this.edge, this.solid]) m.frustumCulled = false;
    this.solid.castShadow = this.solid.receiveShadow = true;
    this.solid.setColorAt(0, new THREE.Color());
    const pool = <T extends THREE.Object3D>(make: () => T, n = 8) => Array.from({ length: n }, () => { const m = make(); m.visible = false; this.root.add(m); return m; });
    this.fuses = pool(() => fuse(kit));
    this.bows = pool(() => ribbon(kit));
    this.gems = pool(() => gem(kit), 16);
    this.grumps = pool(() => { const m = new THREE.Mesh(kit.face('grr'), kit.faceMat); m.scale.setScalar(0.62); return m; });
    this.root.add(this.edge, this.solid, this.letters.mesh, this.links.root);
    this.own = [line, this.solid, this.edge, this.letters, this.links, this.booms, this.solid.material as THREE.Material];
  }

  /** Bring the tower to what the room says. `now`: we just came in, so nothing falls. */
  set(view: BlastView, now: boolean): void {
    const start = [...this.bodies.values()].reduce((m, b) => Math.max(m, b.popAt), 0);
    const wait = start ? start + 0.1 : 0;
    const above = new Array<number>(COLS).fill(0);
    view.ids.forEach((id, i) => {
      const c = Math.floor(i / ROWS);
      const r = i % ROWS;
      const kind = view.kinds[i];
      let b = this.bodies.get(id);
      if (!b) {
        b = { id, ch: '', kind, c, y: now ? r : ROWS + 1.2 + above[c]++ * 1.15 + rand(0, 0.4), to: r, v: 0, fallAt: now ? 0 : wait + c * 0.03, popAt: 0, squash: 0, held: 0, lift: 0, ox: 0, oy: 0, vx: 0, vy: 0, hopAt: -9, noAt: -9, big: 1, color: new THREE.Color(COLORS[kind]) };
        this.bodies.set(id, b);
      } else if (b.to !== r) b.fallAt = wait;
      b.to = r;
      b.kind = kind;
      b.ch = view.letters[i];
    });
    const here = new Set(view.ids);
    for (const b of this.bodies.values()) if (!here.has(b.id) && !b.popAt) this.bodies.delete(b.id);
  }

  /** These burst one after the other. Returns when the last one goes. */
  burst(ids: readonly number[], more: readonly number[]): number {
    const step = Math.min(0.055, 0.4 / Math.max(1, ids.length));
    let at = this.t + 0.001;
    for (const id of ids) { const b = this.bodies.get(id); if (b) b.popAt = at; at += step; }
    for (const id of more) { const b = this.bodies.get(id); if (b) b.popAt = at + rand(0, 0.12); }
    return at;
  }

  hold(ids: readonly number[], good: boolean, cursor = -1): void {
    for (const b of this.bodies.values()) {
      const k = ids.indexOf(b.id);
      const held = k < 0 ? 0 : good ? 2 : 1;
      if (held && !b.held) b.squash = 0.2;
      // It is a word: a ripple runs along it.
      if (held === 2 && b.held !== 2) b.hopAt = this.t + k * 0.045;
      b.held = held;
    }
    this.path = ids;
    this.cursor = cursor;
  }

  /** Not a word: these shake their heads. */
  refuse(ids: readonly number[]): void {
    for (const id of ids) { const b = this.bodies.get(id); if (b) b.noAt = this.t; }
  }

  /** Neighbours of a burst get a shove. */
  private shove(c: number, y: number): void {
    for (const b of this.bodies.values()) {
      const dx = b.c - c;
      const dy = b.y - y;
      const d = Math.hypot(dx, dy);
      if (!d || d > 2.3) continue;
      const push = (2.6 * (1 - d / 2.6)) / d;
      b.vx += dx * push;
      b.vy += dy * push;
    }
  }
  private path: readonly number[] = [];

  /** Front of a block on the stage. False when it is gone. */
  where(id: number, out: THREE.Vector3): boolean {
    const b = this.bodies.get(id);
    if (!b || b.popAt) return false;
    out.set(colX(b.c), rowY(b.y), DEPTH).add(this.root.position);
    return true;
  }

  /** The block at this spot of the tower, in stage units from its foot. */
  at(x: number, y: number, middle: boolean): number {
    const c = Math.round(x / STEP + (COLS - 1) / 2);
    if (c < 0 || c >= COLS) return -1;
    let best = -1;
    let close = middle ? 0.43 : 0.6;
    for (const b of this.bodies.values()) {
      if (b.c !== c || b.popAt) continue;
      const d = Math.hypot(x / STEP + (COLS - 1) / 2 - c, y / STEP - 0.5 - b.y);
      if (d < close) {
        close = d;
        best = b.id;
      }
    }
    return best;
  }

  tick(dt: number, t: number): void {
    this.t = t;
    let n = 0;
    let f = 0;
    let g = 0;
    let s = 0;
    let d = 0;
    let popped = 0;
    const tail = this.bodies.get(this.path[this.path.length - 1]);
    for (const b of this.bodies.values()) {
      if (b.popAt && t >= b.popAt) {
        this.bodies.delete(b.id);
        const p = this.root.localToWorld(this.o.position.set(colX(b.c), rowY(b.y), DEPTH / 2));
        this.bits.burst(p, [COLORS[b.kind], '#ffffff', b.kind === '.' ? WORD : '#ffd84d'], b.kind === '.' ? 9 : 22, b.kind === '.' ? 4 : 7, -9);
        this.booms.go(p, b.kind);
        this.shove(b.c, b.y);
        popped++;
        continue;
      }
      if (t >= b.fallAt && b.y !== b.to) {
        b.v -= 46 * dt;
        b.y += b.v * dt;
        if (b.y <= b.to) {
          const hard = b.v < -7;
          b.squash = clamp(-b.v * 0.018, 0, 0.3);
          if (hard) this.sound.land(b.kind === 's');
          b.y = b.to;
          b.v = 0;
        }
      }
      b.squash = Math.max(0, b.squash - dt * 0.9);
      b.lift += ((b.held ? 0.36 : 0) - b.lift) * ease(22, dt);
      b.vx = (b.vx - b.ox * 420 * dt) * 0.0006 ** dt;
      b.vy = (b.vy - b.oy * 420 * dt) * 0.0006 ** dt;
      b.ox = clamp(b.ox + b.vx * dt, -0.16, 0.16);
      b.oy = clamp(b.oy + b.vy * dt, -0.16, 0.16);
      const hop = clamp((t - b.hopAt) / 0.32, 0, 1);
      const no = clamp(1 - (t - b.noAt) / 0.4, 0, 1);
      b.big += ((b.popAt ? 1.12 : b.held ? (b === tail ? 1.13 + Math.sin(t * 9) * 0.025 : 1.07) : 1) - b.big) * ease(20, dt);
      const near = b.big;
      const w = Math.sin(b.squash * 24) * b.squash;
      this.o.position.set(colX(b.c) + b.ox + Math.sin(t * 52) * 0.07 * no, rowY(b.y) + b.oy - (w * SIZE) / 2 + Math.sin(hop * Math.PI) * 0.1, b.lift + Math.sin(hop * Math.PI) * 0.4);
      this.o.rotation.set(0, 0, b.kind === 'b' ? Math.sin(t * 16 + b.id) * 0.035 : b.kind === 'g' ? Math.sin(t * 4 + b.id) * 0.06 : 0);
      this.o.scale.set((1 + w * 0.7) * near, (1 - w) * near, near);
      this.o.updateMatrix();
      this.solid.setMatrixAt(n, this.o.matrix);
      this.edge.setMatrixAt(n, this.o.matrix);
      const far = tail && !b.held && (Math.abs(b.c - tail.c) > 1 || Math.abs(b.to - tail.to) > 1);
      b.color.lerp(this.want.set(no ? WRONG : b.held === 2 ? WORD : b.held ? PICKED : far ? FAR[b.kind] : COLORS[b.kind]), ease(24, dt));
      this.solid.setColorAt(n, b.color);
      if (b.kind === 's') {
        const m = this.grumps[s++];
        if (m) this.put(m, 0, 0.02, (DEPTH / 2) * near + 0.01);
      }
      if (b.kind === 'b' && this.fuses[f]) this.put(this.fuses[f++], 0.19, 0.19, (DEPTH / 2) * near + 0.03);
      if (b.kind === 'd' && this.gems[d]) this.put(this.gems[d++], 0.21, 0.21, (DEPTH / 2) * near + 0.03);
      if (b.kind === 'g' && this.bows[g]) this.put(this.bows[g++], 0.17, 0.2, (DEPTH / 2) * near + 0.03);
      // A bigger block has its front further out, too.
      this.o.position.z += (DEPTH / 2) * near + 0.012;
      if (b.kind === 's') this.o.scale.setScalar(0);
      this.o.updateMatrix();
      this.letters.set(n, this.o.matrix, b.kind === 's' ? undefined : b.ch);
      n++;
    }
    this.booms.tick(dt);
    if (popped) this.sound.burst(popped);
    this.fuses.forEach((m, i) => { m.visible = i < f; if (m.visible) m.children[1].scale.setScalar(0.85 + Math.sin(t * 22 + i) * 0.25); });
    this.bows.forEach((m, i) => { m.visible = i < g; });
    this.gems.forEach((m, i) => { m.visible = i < d; m.rotation.y = t * 2 + i; });
    this.grumps.forEach((m, i) => { m.visible = i < s; });
    this.letters.done(n);
    for (const m of [this.solid, this.edge]) {
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
    }
    this.solid.instanceColor!.needsUpdate = true;
    this.drawPath();
  }

  private readonly want = new THREE.Color();
  private put(m: THREE.Object3D, x: number, y: number, z: number): void {
    m.position.copy(this.o.position);
    m.position.x += x;
    m.position.y += y;
    m.position.z += z;
    m.rotation.copy(this.o.rotation);
  }

  private drawPath(): void {
    this.links.draw(this.path.flatMap((id) => {
      const b = this.bodies.get(id);
      return b ? [{ x: colX(b.c), y: rowY(b.y), z: (DEPTH / 2) * 1.14 + b.lift + 0.05 }] : [];
    }));
    const on = this.bodies.get(this.cursor);
    this.links.point(on ? { x: colX(on.c), y: rowY(on.to), z: DEPTH / 2 + on.lift + 0.12 } : null, this.t);
  }

  clear(): void {
    this.bodies.clear();
    this.path = [];
    this.cursor = -1;
  }
  dispose(): void {
    for (const o of this.own) o.dispose();
  }
}

/** A little round bomb in the corner of the block, where no neighbour can hide it. */
function fuse(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(kit.geo('bombBall', () => new THREE.SphereGeometry(0.155, 22, 16)), kit.ink);
  const spark = new THREE.Mesh(kit.geo('spark', () => new THREE.OctahedronGeometry(0.1)), new THREE.MeshBasicMaterial({ color: '#fff000' }));
  spark.position.set(0.11, 0.17, 0.06);
  g.add(ball, spark);
  return g;
}
function gem(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.Mesh(kit.geo('gem', () => new THREE.OctahedronGeometry(0.17)), kit.toon('#2bb8ff'));
  kit.outline(m, 0.025);
  g.add(m);
  return g;
}
function ribbon(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(kit.geo('loop', () => new THREE.TorusGeometry(0.11, 0.045, 8, 16)), kit.toon('#ff5cab'));
    kit.outline(m, 0.02);
    m.position.set(s * 0.12, 0.06, 0);
    m.rotation.z = s * 0.5;
    g.add(m);
  }
  return g;
}
