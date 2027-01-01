/** The dig site of Word Hunt: stone tiles in a crate of sand. They come up when a new word is buried, sink when there is nothing under them, and glow when they belong to the secret. */
import * as THREE from 'three';
import { CELLS, SIDE } from '@/shared/v2/classic/board';
import { STEP, type LetterBoard } from '../boardShow';
import { Glyphs } from '../glyphs';
import { INK, clamp, ease, growing, rand, type Bits, type Kit } from '../kit';
import { Links } from '../links';

const SIZE = 0.87;
const THICK = 0.5;
const PLAIN = ['#f0deb8', '#e8d2a6', '#f5e6c6'];
const COLD = '#9a8474';
const GOLD = '#ffc93c';
const SAND = '#d8b27c';
const PICKED = '#2fe0f5';
const WORD = '#bfff00';
const WRONG = '#ff5a6e';
const FAR = new THREE.Color('#4a3f7a');
const MOST_FLIES = 3;
/** How far the top of a stone sticks out of the sand. */
const UP: Record<string, number> = { '.': 0.3, c: 0.12, h: 0.42 };

interface Stone {
  ch: string;
  /** What comes up when it turns over. */
  next: string;
  turnAt: number;
  kind: string;
  /** The finger ran over it: it shows what is under it at this moment. */
  showAt: number;
  want: string;
  held: 0 | 1 | 2;
  up: number;
  squash: number;
  hopAt: number;
  noAt: number;
  color: THREE.Color;
}

export class Stones implements LetterBoard {
  readonly root = new THREE.Group();
  private readonly stones: Stone[] = Array.from({ length: CELLS }, (_, i) => ({
    ch: '', next: '', turnAt: 0, kind: '.', showAt: 0, want: '.', held: 0, up: -0.3, squash: 0, hopAt: -9, noAt: -9, color: new THREE.Color(PLAIN[i % 3]),
  }));
  private readonly solid: THREE.InstancedMesh;
  private readonly edge: THREE.InstancedMesh;
  private readonly glow: THREE.InstancedMesh;
  private readonly letters: Glyphs;
  private readonly links: Links;
  private readonly flies: THREE.Group[];
  private readonly line = growing(INK, 0.05);
  private readonly o = new THREE.Object3D();
  private readonly face = new THREE.Object3D();
  private readonly m = new THREE.Matrix4();
  private readonly want = new THREE.Color();
  private path: readonly number[] = [];
  private cursor = -1;
  private tint: string | null = null;
  /** The last word sent: its stones show what is under them one after the other. */
  private last: readonly number[] = [];
  private lamps: readonly number[] = [];
  private t = 0;

  constructor(kit: Kit, private readonly bits: Bits, halo: THREE.Texture, private readonly sound: { show: (hot: boolean, n: number) => void; turn: () => void }) {
    const slab = kit.box(SIZE, SIZE, THICK, 0.13, 5);
    this.solid = new THREE.InstancedMesh(slab, kit.toon('#ffffff', { roughness: 0.62 }), CELLS);
    this.edge = new THREE.InstancedMesh(slab, this.line, CELLS);
    this.letters = new Glyphs(kit, CELLS, 0.84);
    this.links = new Links(kit);
    this.glow = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({ map: halo, color: '#ffb52e', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 }), CELLS);
    for (const m of [this.solid, this.edge, this.glow]) m.frustumCulled = false;
    this.solid.castShadow = this.solid.receiveShadow = true;
    this.solid.setColorAt(0, new THREE.Color());
    this.flies = Array.from({ length: MOST_FLIES }, () => firefly(halo));
    this.root.add(this.glow, this.edge, this.solid, this.letters.mesh, this.links.root, ...this.flies);
  }

  /** What the room says. `now`: we just came in, so nothing moves. */
  set(letters: string, dug: string, flies: readonly number[], now: boolean): void {
    const fresh = letters !== this.stones.map((s) => (s.turnAt ? s.next : s.ch)).join('');
    this.stones.forEach((s, i) => {
      if (fresh) {
        s.next = letters[i] ?? '';
        const away = Math.floor(i / SIDE) + (SIDE - 1 - (i % SIDE));
        s.turnAt = now ? 0 : this.t + 0.05 + away * 0.07 + rand(0, 0.05);
        if (now) s.ch = s.next;
        s.kind = s.want = '.';
        s.showAt = 0;
      }
      const kind = dug[i] || '.';
      if (kind === s.want) return;
      s.want = kind;
      const k = this.last.indexOf(i);
      s.showAt = now ? 0 : this.t + (k < 0 ? 0.35 : 0.06 + k * 0.09);
      if (now) s.kind = kind;
    });
    if (fresh) this.last = [];
    this.lamps = flies;
  }

  /** The word I just sent. */
  sent(ids: readonly number[]): void {
    this.last = [...ids];
  }

  hold(ids: readonly number[], good: boolean, cursor = -1, tint: string | null = null): void {
    this.stones.forEach((s, i) => {
      const k = ids.indexOf(i);
      const held = k < 0 ? 0 : good ? 2 : 1;
      if (held && !s.held) s.squash = 0.18;
      if (held === 2 && s.held !== 2) s.hopAt = this.t + k * 0.045;
      s.held = held;
    });
    this.path = ids;
    this.cursor = cursor;
    this.tint = tint;
  }

  refuse(ids: readonly number[]): void {
    for (const i of ids) this.stones[i].noAt = this.t;
  }

  cheer(ids: readonly number[], colors: readonly string[]): void {
    ids.forEach((i, k) => {
      this.stones[i].hopAt = this.t + k * 0.05;
      this.where(i, this.o.position);
      this.bits.burst(this.o.position, colors, 9, 3.4, -8);
    });
  }

  private spot(i: number): { x: number; y: number } {
    return { x: (Math.floor(i / SIDE) - (SIDE - 1) / 2) * STEP, y: ((i % SIDE) - (SIDE - 1) / 2) * STEP };
  }
  where(i: number, out: THREE.Vector3): void {
    const p = this.spot(i);
    this.root.localToWorld(out.set(p.x, p.y, 0.8));
  }
  at(x: number, y: number, middle: boolean): number {
    let best = -1;
    let close = (middle ? 0.43 : 0.6) * STEP;
    for (let i = 0; i < CELLS; i++) {
      const p = this.spot(i);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < close) { close = d; best = i; }
    }
    return best;
  }

  /** `sunk`: the secret is out, so everything else goes back into the sand. */
  tick(dt: number, t: number, sunk: boolean): void {
    this.t = t;
    let turned = false;
    let glowing = 0;
    let written = 0;
    this.stones.forEach((s, i) => {
      const p = this.spot(i);
      // Turning over: the new letter is on the back.
      const k = s.turnAt ? clamp((t - s.turnAt) / 0.42, 0, 1) : 1;
      if (s.turnAt && k >= 0.5 && s.ch !== s.next) { s.ch = s.next; turned = true; this.puff(i, 4); }
      if (s.turnAt && k >= 1) { s.turnAt = 0; s.squash = 0.2; }
      if (s.showAt && t >= s.showAt) this.show(s, i);
      const hot = s.kind === 'h';
      const goal = !s.ch ? -0.12 : sunk && !hot ? -0.05 : UP[s.kind] + (s.held ? 0.2 : 0) + (hot ? Math.sin(t * 3 + i) * 0.03 : 0);
      s.up += (goal - s.up) * ease(16, dt);
      s.squash = Math.max(0, s.squash - dt * 0.9);
      const hop = Math.sin(clamp((t - s.hopAt) / 0.32, 0, 1) * Math.PI);
      const no = clamp(1 - (t - s.noAt) / 0.4, 0, 1);
      const w = Math.sin(s.squash * 24) * s.squash;
      const spin = k < 0.5 ? k * Math.PI : (k - 1) * Math.PI;
      const big = s.held ? 1.06 : 1;
      this.o.position.set(p.x + Math.sin(t * 52) * 0.07 * no, p.y, s.up + hop * 0.36 + Math.sin(k * Math.PI) * 0.55);
      this.o.rotation.set(spin, 0, s.ch ? 0 : Math.sin(i * 7.3) * 0.12);
      this.o.scale.set((1 + w * 0.5) * big, (1 + w * 0.5) * big, 1 - w);
      this.o.updateMatrix();
      this.solid.setMatrixAt(i, this.o.matrix);
      this.edge.setMatrixAt(i, this.o.matrix);
      s.color.lerp(this.want.set(this.colorOf(s, i, no > 0, sunk)), ease(20, dt));
      this.solid.setColorAt(i, s.color);
      if (s.ch) {
        this.face.position.set(0, 0, THICK / 2 + 0.012);
        this.face.updateMatrix();
        this.letters.set(written++, this.m.multiplyMatrices(this.o.matrix, this.face.matrix), s.ch);
      }
      if (hot && s.ch) {
        this.o.rotation.set(0, 0, 0);
        this.o.position.set(p.x, p.y, 0.13);
        this.o.scale.setScalar(1 + Math.sin(t * 3.4 + i) * 0.07);
        this.o.updateMatrix();
        this.glow.setMatrixAt(glowing++, this.o.matrix);
      }
    });
    if (turned) this.sound.turn();
    this.letters.done(written);
    this.glow.count = glowing;
    for (const m of [this.solid, this.edge, this.glow]) m.instanceMatrix.needsUpdate = true;
    this.solid.instanceColor!.needsUpdate = true;
    const top = (i: number) => this.stones[i].up + THICK / 2 + 0.07;
    this.links.draw(this.path.map((i) => ({ ...this.spot(i), z: top(i) })));
    this.links.point(this.cursor < 0 ? null : { ...this.spot(this.cursor), z: top(this.cursor) + 0.06 }, t);
    this.buzzAbout(dt, t);
  }

  private show(s: Stone, i: number): void {
    s.showAt = 0;
    s.kind = s.want;
    s.squash = 0.26;
    const hot = s.kind === 'h';
    if (hot) s.hopAt = this.t;
    this.puff(i, hot ? 0 : 7);
    if (hot) {
      this.where(i, this.o.position);
      this.bits.burst(this.o.position, ['#fff6a8', '#ffc93c', '#ffffff'], 16, 4, -7);
    }
    this.sound.show(hot, this.stones.filter((x) => x.kind === 'h').length);
  }

  private puff(i: number, n: number): void {
    if (!n) return;
    this.where(i, this.o.position);
    this.bits.burst(this.o.position, ['#e7c48f', '#c99a63', '#f3dcb0'], n, 2.6, -9);
  }

  private colorOf(s: Stone, i: number, no: boolean, sunk: boolean): THREE.ColorRepresentation {
    if (no) return WRONG;
    if (s.held) return this.tint ?? (s.held === 2 ? WORD : PICKED);
    if (!s.ch) return SAND;
    if (s.kind === 'h') return GOLD;
    const own = s.kind === 'c' ? COLD : PLAIN[i % 3];
    return sunk ? this.want.set(own).lerp(FAR, 0.72) : own;
  }

  /** A firefly comes in from the dark and hovers over the letter it found. */
  private buzzAbout(dt: number, t: number): void {
    this.flies.forEach((f, n) => {
      const i = this.lamps[n];
      if (i === undefined) {
        f.visible = false;
        f.position.set(n % 2 ? 4 : -4, 4.5, 2.5);
        return;
      }
      f.visible = true;
      const p = this.spot(i);
      const goal = this.want3.set(p.x + 0.31 + Math.sin(t * 2.3 + n) * 0.08, p.y + 0.34 + Math.cos(t * 3.1 + n * 2) * 0.09, 1.08 + Math.sin(t * 4 + n) * 0.06);
      f.position.lerp(goal, ease(3.2, dt));
      f.rotation.z = Math.sin(t * 2 + n) * 0.3;
      f.children[0].scale.setScalar(0.8 + Math.sin(t * 6 + n) * 0.14);
      for (const [k, s] of [[2, 1], [3, -1]]) f.children[k].rotation.y = s * (0.5 + Math.sin(t * 40) * 0.6);
    });
  }
  private readonly want3 = new THREE.Vector3();

  clear(): void {
    this.hold([], false);
    this.lamps = [];
    for (const s of this.stones) Object.assign(s, { ch: '', next: '', turnAt: 0, kind: '.', want: '.', showAt: 0, up: -0.3 });
  }

  dispose(): void {
    this.letters.dispose();
    this.links.dispose();
    this.line.dispose();
    (this.solid.material as THREE.Material).dispose();
    (this.glow.material as THREE.Material).dispose();
    this.glow.geometry.dispose();
    for (const m of [this.solid, this.edge, this.glow]) m.dispose();
    for (const f of this.flies) f.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); (m.material as THREE.Material | undefined)?.dispose(); });
  }
}

function firefly(halo: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const light = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: '#d8ff4a', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.13, 4, 12), new THREE.MeshBasicMaterial({ color: '#f4ff9c' }));
  g.add(light, body);
  for (const s of [1, -1]) g.add(new THREE.Mesh(new THREE.CircleGeometry(0.13, 14).scale(1, 0.6, 1).translate(s * 0.13, 0.06, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, side: THREE.DoubleSide })));
  g.visible = false;
  return g;
}
