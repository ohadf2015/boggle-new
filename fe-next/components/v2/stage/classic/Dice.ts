/** The letter dice of Classic: they tumble, land face up, light up under a finger, and turn with their tray. A handful of draw calls for all of them. */
import * as THREE from 'three';
import { CELLS, SIDE } from '@/shared/v2/classic/board';
import { Glyphs } from '../glyphs';
import { INK, clamp, ease, growing, rand, type Bits, type Kit } from '../kit';
import { Links } from '../links';

/** One die with its gap, in stage units. */
export const STEP = 0.96;
const SIZE = 0.84;
export const HALF = (SIDE * STEP) / 2;
const TURN_S = 0.5;
const CREAM = '#fff3da';
const GOLD = '#ffc93c';
const PICKED = '#2fe0f5';
const WORD = '#bfff00';
const WRONG = '#ff5a6e';
const DIM = new THREE.Color('#41338a');
const FAR = { plain: new THREE.Color(CREAM).lerp(DIM, 0.62), gold: new THREE.Color(GOLD).lerp(DIM, 0.4) };
const ANY = 'ABCDEFGHIKLMNOPRSTUVWY';
const ANY_HE = 'אבגדהוזחטיכלמנסעפצקרשת';
const TAU = Math.PI * 2;

interface Die {
  ch: string;
  /** Letters on the other sides, only seen while it tumbles. */
  sides: string[];
  /** How far it has rolled, and how fast. */
  roll: number;
  spin: number;
  /** It stops rolling at this moment. */
  landAt: number;
  squash: number;
  held: 0 | 1 | 2;
  lift: number;
  hopAt: number;
  noAt: number;
  big: number;
  color: THREE.Color;
}

export class Dice {
  readonly root = new THREE.Group();
  private readonly dice: Die[] = Array.from({ length: CELLS }, () => ({
    ch: '', sides: [], roll: 0, spin: rand(7, 12), landAt: 0, squash: 0, held: 0, lift: 0, hopAt: -9, noAt: -9, big: 1, color: new THREE.Color(CREAM),
  }));
  private readonly solid: THREE.InstancedMesh;
  private readonly edge: THREE.InstancedMesh;
  private readonly letters: Glyphs;
  private readonly links: Links;
  private readonly star: THREE.Mesh;
  private readonly line = growing(INK, 0.05);
  private readonly o = new THREE.Object3D();
  private readonly face = new THREE.Object3D();
  private readonly m = new THREE.Matrix4();
  private readonly want = new THREE.Color();
  private path: readonly number[] = [];
  private cursor = -1;
  private tint: string | null = null;
  private gold: number | null = null;
  /** The star flies from the die it was on. */
  private flown = 1;
  private readonly from = new THREE.Vector3();
  private rolling = false;
  /** Quarter turns to the right, and how far the picture of it is. */
  private quarters = 0;
  private angle = 0;
  private turnAt = -9;
  private turnFrom = 0;
  private t = 0;

  constructor(kit: Kit, private readonly bits: Bits, private readonly sound: { land: (n: number) => void }) {
    const box = kit.box(SIZE, SIZE, SIZE, 0.17, 6);
    this.solid = new THREE.InstancedMesh(box, kit.toon('#ffffff'), CELLS);
    this.edge = new THREE.InstancedMesh(box, this.line, CELLS);
    // Four sides each: more than that never shows.
    this.letters = new Glyphs(kit, CELLS * 4, 0.8);
    this.links = new Links(kit);
    for (const m of [this.solid, this.edge]) m.frustumCulled = false;
    this.solid.castShadow = this.solid.receiveShadow = true;
    this.solid.setColorAt(0, new THREE.Color());
    this.star = new THREE.Mesh(kit.geo('goldStar', starShape), kit.toon('#ffffff'));
    kit.outline(this.star, 0.03);
    this.star.visible = false;
    this.root.add(this.edge, this.solid, this.letters.mesh, this.links.root, this.star);
  }

  /** The dice jump about in their tray until `land`. */
  tumble(hebrew: boolean): void {
    const all = hebrew ? ANY_HE : ANY;
    this.rolling = true;
    this.quarters = this.angle = this.turnFrom = 0;
    this.turnAt = -9;
    for (const d of this.dice) d.sides = Array.from({ length: 4 }, () => all[Math.floor(Math.random() * all.length)]);
  }

  /** What the room says. `now`: we just came in, so nothing rolls. */
  set(letters: string, gold: number | null, now: boolean): void {
    if (letters) {
      this.dice.forEach((d, i) => { d.ch = letters[i]; });
      if (now) { this.rolling = false; for (const d of this.dice) d.roll = 0; }
      else if (this.rolling) this.land();
    }
    if (gold === this.gold) return;
    if (this.gold !== null) this.where(this.gold, this.from, false);
    this.flown = this.gold === null || now ? 1 : 0;
    this.gold = gold;
  }

  private land(): void {
    this.rolling = false;
    this.dice.forEach((d, i) => {
      // From the middle out, all within half a second.
      const away = Math.hypot(Math.floor(i / SIDE) - 2, (i % SIDE) - 2);
      d.landAt = this.t + 0.04 + away * 0.13 + rand(0, 0.07);
    });
  }

  /** Turn the whole tray one quarter to the right. */
  turn(): void {
    this.quarters++;
    this.turnFrom = this.angle;
    this.turnAt = this.t;
  }
  get turns(): number {
    return this.quarters;
  }

  hold(ids: readonly number[], good: boolean, cursor = -1, tint: string | null = null): void {
    this.dice.forEach((d, i) => {
      const k = ids.indexOf(i);
      const held = k < 0 ? 0 : good ? 2 : 1;
      if (held && !d.held) d.squash = 0.2;
      // It is a word: a ripple runs along it.
      if (held === 2 && d.held !== 2) d.hopAt = this.t + k * 0.045;
      d.held = held;
    });
    this.path = ids;
    this.cursor = cursor;
    this.tint = tint;
  }

  /** Not a word: these shake their heads. */
  refuse(ids: readonly number[]): void {
    for (const i of ids) this.dice[i].noAt = this.t;
  }

  /** A word was paid: its dice jump one after the other. */
  cheer(ids: readonly number[], colors: readonly string[]): void {
    ids.forEach((i, k) => {
      this.dice[i].hopAt = this.t + k * 0.05;
      this.where(i, this.o.position);
      this.bits.burst(this.o.position, colors, 7, 3.2, -8);
    });
  }

  /** Middle of a place on the tray, wherever it has turned to. */
  private spot(i: number): { x: number; y: number } {
    const x = (Math.floor(i / SIDE) - (SIDE - 1) / 2) * STEP;
    const y = ((i % SIDE) - (SIDE - 1) / 2) * STEP;
    const [c, s] = [Math.cos(this.angle), Math.sin(this.angle)];
    return { x: x * c + y * s, y: y * c - x * s };
  }

  /** Top of a die, on the stage or on the tray. */
  where(i: number, out: THREE.Vector3, world = true): void {
    const p = this.spot(i);
    out.set(p.x, p.y, SIZE);
    if (world) this.root.localToWorld(out);
  }

  /** The die at this spot of the tray, or -1. */
  at(x: number, y: number, middle: boolean): number {
    let best = -1;
    let close = (middle ? 0.43 : 0.6) * STEP;
    for (let i = 0; i < CELLS; i++) {
      const p = this.spot(i);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < close) {
        close = d;
        best = i;
      }
    }
    return best;
  }

  /** Turns `frame` along with the dice. Returns 0 at rest and up to 1 in the middle of a turn. */
  tick(dt: number, t: number, frame: THREE.Object3D): number {
    this.t = t;
    const k = clamp((t - this.turnAt) / TURN_S, 0, 1);
    const s = k * k * (3 - 2 * k);
    this.angle = this.turnFrom + (this.quarters * Math.PI * 0.5 - this.turnFrom) * s;
    frame.rotation.z = -this.angle;
    // Square dice need room to pass each other's corners.
    const turning = Math.sin(k * Math.PI);
    const slim = 1 - turning * 0.27;
    const tail = this.path[this.path.length - 1];
    let landed = 0;
    let n = 0;
    this.dice.forEach((d, i) => {
      const p = this.spot(i);
      const loose = this.rolling || t < d.landAt;
      if (loose) {
        d.roll += d.spin * dt;
      } else if (d.landAt) {
        d.landAt = 0;
        d.roll = 0;
        d.squash = 0.28;
        landed++;
      }
      d.squash = Math.max(0, d.squash - dt * 0.9);
      d.lift += ((d.held ? 0.3 : 0) - d.lift) * ease(22, dt);
      const hop = Math.sin(clamp((t - d.hopAt) / 0.32, 0, 1) * Math.PI);
      const no = clamp(1 - (t - d.noAt) / 0.4, 0, 1);
      d.big += ((d.held ? (i === tail ? 1.12 : 1.06) : 1) - d.big) * ease(20, dt);
      const w = Math.sin(d.squash * 24) * d.squash;
      const jump = loose ? Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.5 : 0;
      this.o.position.set(p.x + Math.sin(t * 52) * 0.07 * no, p.y, SIZE / 2 + d.lift + hop * 0.42 + jump);
      this.o.rotation.set(d.roll, 0, loose ? Math.sin(t * 13 + i) * 0.22 : 0);
      this.o.scale.set((1 + w * 0.5) * d.big, (1 + w * 0.5) * d.big, (1 - w) * d.big).multiplyScalar(loose ? 0.86 : slim);
      this.o.updateMatrix();
      this.solid.setMatrixAt(i, this.o.matrix);
      this.edge.setMatrixAt(i, this.o.matrix);
      d.color.lerp(this.want.set(this.colorOf(d, i, tail, no > 0)), ease(24, dt));
      this.solid.setColorAt(i, d.color);
      for (let f = 0; f < (loose ? 4 : 1); f++) {
        this.face.rotation.set((-f * Math.PI) / 2, 0, 0);
        this.face.position.set(0, 0, SIZE / 2 + 0.012).applyEuler(this.face.rotation);
        this.face.updateMatrix();
        this.letters.set(n++, this.m.multiplyMatrices(this.o.matrix, this.face.matrix), loose || !d.ch ? d.sides[f] ?? 'A' : d.ch);
      }
    });
    if (landed) this.sound.land(landed);
    this.letters.done(n);
    for (const m of [this.solid, this.edge]) m.instanceMatrix.needsUpdate = true;
    this.solid.instanceColor!.needsUpdate = true;
    this.links.draw(this.path.map((i) => ({ ...this.spot(i), z: SIZE * 1.06 + this.dice[i].lift + 0.05 })));
    this.links.point(this.cursor < 0 ? null : { ...this.spot(this.cursor), z: SIZE + this.dice[this.cursor].lift + 0.12 }, t);
    this.shine(dt, t);
    return turning;
  }

  private colorOf(d: Die, i: number, tail: number | undefined, no: boolean): THREE.ColorRepresentation {
    const gold = i === this.gold && this.flown >= 1;
    if (no) return WRONG;
    if (d.held) return this.tint ?? (d.held === 2 ? WORD : PICKED);
    const step = tail === undefined ? 0 : Math.max(Math.abs(Math.floor(i / SIDE) - Math.floor(tail / SIDE)), Math.abs((i % SIDE) - (tail % SIDE)));
    if (step > 1 || (this.tint && this.path.length)) return gold ? FAR.gold : FAR.plain;
    return gold ? GOLD : CREAM;
  }

  /** The star sits on the corner of the gold die, and jumps over when the gold moves. */
  private shine(dt: number, t: number): void {
    this.star.visible = this.gold !== null && !this.rolling;
    if (this.gold === null) return;
    this.where(this.gold, this.o.position, false);
    if (this.flown < 1) {
      this.flown = Math.min(1, this.flown + dt / 0.55);
      const k = this.flown;
      this.star.position.lerpVectors(this.from, this.o.position, k * k * (3 - 2 * k));
      this.star.position.z += Math.sin(k * Math.PI) * 1.5 + 0.25;
      this.star.scale.setScalar(1 + Math.sin(k * Math.PI) * 1.3);
      this.star.rotation.z = k * TAU;
      if (k === 1) {
        this.dice[this.gold].hopAt = t;
        this.bits.burst(this.root.localToWorld(this.star.position.clone()), ['#fff6a8', GOLD, '#ffffff'], 14, 3.4);
      }
      return;
    }
    this.star.position.copy(this.o.position);
    this.star.position.x += SIZE * 0.33;
    this.star.position.y += SIZE * 0.33;
    this.star.position.z += this.dice[this.gold].lift + 0.1;
    this.star.rotation.z = Math.sin(t * 2.4) * 0.25;
    this.star.scale.setScalar(1 + Math.sin(t * 5) * 0.08);
  }

  clear(): void {
    this.hold([], false);
    this.gold = null;
    this.star.visible = false;
  }

  dispose(): void {
    this.letters.dispose();
    this.links.dispose();
    this.line.dispose();
    for (const m of [this.solid, this.star]) (m.material as THREE.Material).dispose();
    for (const m of [this.solid, this.edge]) m.dispose();
  }
}

function starShape(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 ? 0.1 : 0.2;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 });
}
