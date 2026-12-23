/** The blocks of one tower: they drop in, land with a squash, light up under a finger and burst. A handful of draw calls for all of them. */
import * as THREE from 'three';
import { CELLS, COLS, ROWS } from '@/shared/v2/blast/tower';
import type { BlastView } from '@/shared/v2/blast/types';
import { INK, clamp, ease, growing, rand, type Bits, type Kit } from '../kit';

/** Size of one block with its gap, in stage units. */
export const STEP = 0.78;
const SIZE = 0.7;
const DEPTH = 0.62;
/** Falling and bursting blocks can outnumber the places. */
const MOST = CELLS * 2;
/** One calm wall: what is special about a block says its badge, not its whole face. */
const COLORS: Record<string, string> = { '.': '#fff3da', b: '#fff3da', g: '#fff3da', d: '#fff3da', s: '#6f7690' };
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
  private readonly letters: THREE.InstancedMesh;
  private readonly cells: THREE.InstancedBufferAttribute;
  private readonly sheet: ReturnType<Kit['letterSheet']>;
  private readonly links: THREE.InstancedMesh;
  private readonly linkEdge: THREE.InstancedMesh;
  private readonly ring: THREE.Group;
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
    this.sheet = kit.letterSheet();
    const plane = new THREE.PlaneGeometry(0.66, 0.66);
    this.cells = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2);
    plane.setAttribute('cell', this.cells);
    const ink = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { map: { value: this.sheet.map }, ink: { value: new THREE.Color(INK) }, size: { value: new THREE.Vector2(...this.sheet.size) } },
      vertexShader: 'attribute vec2 cell; uniform vec2 size; varying vec2 u; void main() { u = cell + uv * size; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 ink; varying vec2 u; void main() { float a = texture2D(map, u).a; if (a < .03) discard; gl_FragColor = vec4(ink, a);\n#include <colorspace_fragment>\n}',
    });
    this.letters = new THREE.InstancedMesh(plane, ink, MOST);
    this.links = new THREE.InstancedMesh(kit.box(0.22, 0.13, 0.1, 0.045), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 10);
    this.linkEdge = new THREE.InstancedMesh(kit.box(0.3, 0.21, 0.08, 0.045), new THREE.MeshBasicMaterial({ color: INK }), 10);
    this.ring = cursorRing();
    for (const m of [this.edge, this.solid, this.letters, this.links, this.linkEdge]) m.frustumCulled = false;
    this.solid.castShadow = this.solid.receiveShadow = true;
    this.solid.setColorAt(0, new THREE.Color());
    const pool = <T extends THREE.Object3D>(make: () => T, n = 8) => Array.from({ length: n }, () => { const m = make(); m.visible = false; this.root.add(m); return m; });
    this.fuses = pool(() => fuse(kit));
    this.bows = pool(() => ribbon(kit));
    this.gems = pool(() => gem(kit), 16);
    this.grumps = pool(() => { const m = new THREE.Mesh(kit.face('grr'), kit.faceMat); m.scale.setScalar(0.62); return m; });
    this.root.add(this.edge, this.solid, this.letters, this.linkEdge, this.links, this.ring);
    this.own = [plane, ink, line, this.solid, this.edge, this.letters, this.links, this.links.material as THREE.Material, this.linkEdge, this.linkEdge.material as THREE.Material, ...this.ring.children.flatMap((m) => [(m as THREE.Mesh).geometry, (m as THREE.Mesh).material as THREE.Material]), this.solid.material as THREE.Material];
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
        this.bits.burst(p, [COLORS[b.kind], '#ffffff', b.kind === '.' ? '#bfff00' : '#ff8f3f'], b.kind === '.' ? 12 : 26, b.kind === '.' ? 4 : 6.5, -9);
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
      } else {
        const cell = this.sheet.cell(b.ch);
        this.cells.setXY(n, cell[0], cell[1]);
      }
      if (b.kind === 'b' && this.fuses[f]) this.put(this.fuses[f++], 0.21, 0.2, (DEPTH / 2) * near + 0.03);
      if (b.kind === 'd' && this.gems[d]) this.put(this.gems[d++], 0.21, 0.21, (DEPTH / 2) * near + 0.03);
      if (b.kind === 'g' && this.bows[g]) this.put(this.bows[g++], 0.17, 0.2, (DEPTH / 2) * near + 0.03);
      // A bigger block has its front further out, too.
      this.o.position.z += (DEPTH / 2) * near + 0.012;
      if (b.kind === 's') this.o.scale.setScalar(0);
      this.o.updateMatrix();
      this.letters.setMatrixAt(n, this.o.matrix);
      n++;
    }
    if (popped) this.sound.burst(popped);
    this.fuses.forEach((m, i) => { m.visible = i < f; if (m.visible) m.children[1].scale.setScalar(0.85 + Math.sin(t * 22 + i) * 0.25); });
    this.bows.forEach((m, i) => { m.visible = i < g; });
    this.gems.forEach((m, i) => { m.visible = i < d; m.rotation.y = t * 2 + i; });
    this.grumps.forEach((m, i) => { m.visible = i < s; });
    for (const m of [this.solid, this.edge, this.letters]) {
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
    }
    this.solid.instanceColor!.needsUpdate = true;
    this.cells.needsUpdate = true;
    this.drawPath();
  }

  private readonly want = new THREE.Color();
  private readonly want3 = new THREE.Vector3();
  private put(m: THREE.Object3D, x: number, y: number, z: number): void {
    m.position.copy(this.o.position);
    m.position.x += x;
    m.position.y += y;
    m.position.z += z;
    m.rotation.copy(this.o.rotation);
  }

  /** A chain link over every seam, so the order stays readable and no letter is covered. */
  private drawPath(): void {
    let n = 0;
    for (let k = 1; k < this.path.length; k++) {
      const a = this.bodies.get(this.path[k - 1]);
      const b = this.bodies.get(this.path[k]);
      if (!a || !b) continue;
      const dx = colX(b.c) - colX(a.c);
      const dy = rowY(b.y) - rowY(a.y);
      this.o.position.set((colX(a.c) + colX(b.c)) / 2, (rowY(a.y) + rowY(b.y)) / 2, (DEPTH / 2) * 1.14 + Math.max(a.lift, b.lift) + 0.05);
      this.o.rotation.set(0, 0, Math.atan2(dy, dx));
      this.o.scale.setScalar(1);
      this.o.updateMatrix();
      this.links.setMatrixAt(n, this.o.matrix);
      this.linkEdge.setMatrixAt(n++, this.o.matrix);
    }
    for (const m of [this.links, this.linkEdge]) {
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
    }
    const on = this.bodies.get(this.cursor);
    this.ring.visible = !!on;
    if (on) {
      this.want3.set(colX(on.c), rowY(on.to), DEPTH / 2 + on.lift + 0.12);
      if (this.ring.userData.far) this.ring.position.copy(this.want3);
      else this.ring.position.lerp(this.want3, 0.35);
      this.ring.scale.setScalar(1 + Math.sin(this.t * 7) * 0.03);
    }
    this.ring.userData.far = !on;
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

/** Where the arrow keys are: a thick white frame with an ink edge. */
function cursorRing(): THREE.Group {
  const g = new THREE.Group();
  const frame = (outer: number, inner: number, color: string, z: number) => {
    const square = (r: number, into: THREE.Shape | THREE.Path) => {
      const c = 0.14;
      into.moveTo(-r + c, -r).lineTo(r - c, -r).quadraticCurveTo(r, -r, r, -r + c).lineTo(r, r - c).quadraticCurveTo(r, r, r - c, r).lineTo(-r + c, r).quadraticCurveTo(-r, r, -r, r - c).lineTo(-r, -r + c).quadraticCurveTo(-r, -r, -r + c, -r);
      return into;
    };
    const s = square(outer, new THREE.Shape()) as THREE.Shape;
    s.holes.push(square(inner, new THREE.Path()));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.z = z;
    g.add(m);
  };
  frame(0.5, 0.345, INK, 0);
  frame(0.465, 0.38, '#ffffff', 0.01);
  g.visible = false;
  return g;
}

/** A little round bomb in the corner of the block, where no neighbour can hide it. */
function fuse(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(kit.geo('bombBall', () => new THREE.SphereGeometry(0.115, 22, 16)), kit.ink);
  const spark = new THREE.Mesh(kit.geo('spark', () => new THREE.OctahedronGeometry(0.075)), new THREE.MeshBasicMaterial({ color: '#fff000' }));
  spark.position.set(0.08, 0.13, 0.06);
  g.add(ball, spark);
  return g;
}
function gem(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.Mesh(kit.geo('gem', () => new THREE.OctahedronGeometry(0.12)), kit.toon('#2bb8ff'));
  kit.outline(m, 0.025);
  g.add(m);
  return g;
}
function ribbon(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(kit.geo('loop', () => new THREE.TorusGeometry(0.09, 0.035, 6, 12)), kit.toon('#ff5cab'));
    kit.outline(m, 0.02);
    m.position.set(s * 0.1, 0.08, 0);
    m.rotation.z = s * 0.5;
    g.add(m);
  }
  return g;
}
