/** The marshmallow people: body, hat, and everything they can do. */
import * as THREE from 'three';
import type { Emote, Look } from '@/shared/v2/types';
import type { Mood } from './face';
import { bow, crown, hat } from './hats';
import { soften } from './light';
import { INK, SKINS, clamp, dropMaterials, ease, growing, rand, type Kit, type Paint } from './kit';
import { mess, type Mess } from './mess';
import { WHITE } from './skins';

/** What the face does while an emote plays. */
const FACE: Partial<Record<Emote, Mood>> = { wave: 'joy', laugh: 'joy', love: 'love', wow: 'oh', grr: 'grr', dance: 'joy' };

export class Character {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  /** The seat's colour: hat, bow tie and the sticker edge. The body stays white. */
  private readonly tint: Paint;
  private readonly edge: THREE.MeshBasicMaterial;
  private readonly face: THREE.Mesh;
  private feeling: Mood = 'smile';
  private readonly arms: THREE.Group[];
  private readonly legs: THREE.Group[];
  private hatMesh: THREE.Group | null = null;
  private readonly crownMesh: THREE.Group;
  private readonly crownAt: number;
  private spot: { kind: Mess; g: THREE.Group; age: number } | null = null;
  /** Both arms round something. */
  holding = false;
  /** How much higher the name must float. */
  tall = 0;
  private look: Look = { color: -1, hat: -1 };
  private blink = rand(1, 4);
  private readonly phase = rand(0, 6);

  /** Where they are heading on the floor. */
  readonly goal = new THREE.Vector3();
  speed = 4.6;
  walking = false;
  /** Height and vertical speed, for hops, drops and falls. */
  private vy = 0;
  floor = 0;
  falling = false;
  /** Seconds left of a wave, a dance and so on. */
  private act: { e: Emote; left: number } | null = null;
  dancing = false;
  locked = false;
  private squash = 0;
  /** Which way to look when standing still. */
  facing = 0;

  /** `coat`: only a boss is not white. */
  constructor(private readonly kit: Kit, coat: string = WHITE) {
    const { root, body } = this;
    root.add(body);
    const white = kit.toon(coat);
    this.tint = kit.toon('#ffffff');
    this.edge = growing('#ffffff', 0.085, 1.25);
    const shadow = new THREE.Mesh(kit.geo('shadow', () => new THREE.CircleGeometry(0.52, 32)), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.16, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);
    root.userData.shadow = shadow;

    const torso = new THREE.Mesh(kit.box(1.2, 1.12, 1, 0.27, 6), white);
    torso.position.y = 0.94;
    kit.outline(torso, 0.055);
    this.face = new THREE.Mesh(kit.face('smile'), kit.faceMat);
    this.face.position.set(0, 1.03, 0.504);
    this.face.renderOrder = 1;
    body.add(torso, this.face, bow(kit, this.tint));
    const limb = (x: number, y: number, r: number, len: number, hand: number) => {
      const p = new THREE.Group();
      p.position.set(x, y, 0);
      const a = new THREE.Mesh(kit.geo(`limb${r}`, () => new THREE.CapsuleGeometry(r, len, 8, 20)), white);
      a.position.y = -len / 2;
      kit.outline(a, 0.045);
      p.add(a);
      if (hand) {
        const h = new THREE.Mesh(kit.geo('hand', () => new THREE.SphereGeometry(hand, 22, 16)), white);
        h.position.y = -len - 0.03;
        kit.outline(h, 0.045);
        p.add(h);
      }
      body.add(p);
      return p;
    };
    this.arms = [-1, 1].map((s) => limb(s * 0.6, 0.92, 0.075, 0.26, 0.125));
    this.legs = [-1, 1].map((s) => limb(s * 0.27, 0.48, 0.13, 0.35, 0));
    this.crownMesh = crown(kit);
    this.crownAt = this.crownMesh.position.y;
    this.crownMesh.visible = false;
    body.add(this.crownMesh);
    this.stick(body);
  }

  /** Give every part the seat-coloured edge of a die-cut sticker. */
  private stick(of: THREE.Object3D): void {
    const solid: THREE.Mesh[] = [];
    of.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material.userData.kit) solid.push(o);
    });
    for (const m of solid) soften(m.geometry);
    for (const m of solid) m.add(new THREE.Mesh(m.geometry, this.edge));
  }

  wear(look: Look, champion: boolean): void {
    if (look.color !== this.look.color) {
      this.tint.color.set(SKINS[look.color] ?? SKINS[0]);
      this.edge.color.copy(this.tint.color);
    }
    if (look.hat !== this.look.hat) {
      if (this.hatMesh) this.body.remove(this.hatMesh);
      this.hatMesh = hat(this.kit, look.hat, this.tint);
      if (this.hatMesh) {
        this.stick(this.hatMesh);
        this.body.add(this.hatMesh);
      }
      if (this.look.hat >= 0) this.squash = 0.35;
    }
    this.look = { ...look };
    this.crownMesh.visible = champion;
    if (this.hatMesh) this.hatMesh.visible = !champion;
  }

  /** What somebody just did to them, or null to wash it off. */
  mess(kind: Mess | null): void {
    if (kind === (this.spot?.kind ?? null)) return;
    if (this.spot) {
      this.body.remove(this.spot.g);
      dropMaterials(this.spot.g, this.kit);
    }
    this.spot = kind && { kind, g: mess(this.kit, kind), age: 0 };
    if (this.spot) this.body.add(this.spot.g);
    // The duck takes the crown.
    this.crownMesh.scale.setScalar(kind === 'duck' ? 0.55 : 1);
    this.crownMesh.position.y = this.crownAt + (kind === 'duck' ? 0.92 : 0);
    this.tall = kind === 'duck' ? 0.95 : 0;
    this.squash = 0.5;
  }

  /** A sticker edge that belongs to no seat. */
  rim(color: string): void {
    this.edge.color.set(color);
    this.tint.color.set(color);
  }

  mood(m: Mood): void {
    this.feeling = m;
  }

  place(x: number, y: number, z: number): void {
    this.root.position.set(x, y, z);
    this.goal.set(x, 0, z);
    this.vy = 0;
    this.falling = false;
    this.walking = false;
  }
  /** Fall in from the sky onto the current floor. */
  dropIn(x: number, z: number): void {
    this.place(x, this.floor + 7 + rand(0, 2), z);
  }
  walkTo(x: number, z: number): void {
    this.goal.set(x, 0, z);
    this.walking = true;
  }
  hop(power = 4.2): void {
    if (this.root.position.y <= this.floor + 0.05) this.vy = power;
  }
  /** Lose the ground under their feet. */
  fall(): void {
    this.falling = true;
    this.vy = 5.5;
    this.mood('oh');
  }
  emote(e: Emote): void {
    this.act = { e, left: e === 'dance' ? 3 : 1.6 };
    if (e === 'wow' || e === 'laugh') this.hop(3.4);
  }

  /** Returns true on the frame they hit the ground hard. */
  tick(dt: number, t: number): boolean {
    const p = this.root.position;
    let landed = false;

    this.vy -= 17 * dt;
    p.y += this.vy * dt;
    if (!this.falling && p.y <= this.floor) {
      if (this.vy < -5) {
        landed = true;
        this.squash = 0.45;
      }
      p.y = this.floor;
      this.vy = Math.max(0, this.vy);
    }

    const dx = this.goal.x - p.x;
    const dz = this.goal.z - p.z;
    const left = Math.hypot(dx, dz);
    if (this.walking && left > 0.03) {
      const go = Math.min(left, this.speed * dt);
      p.x += (dx / left) * go;
      p.z += (dz / left) * go;
      this.turn(Math.atan2(dx, dz), dt, 12);
      if (left > 0.35) this.hop(2.6);
    } else {
      this.walking = false;
      this.turn(this.facing, dt, 7);
    }

    this.pose(dt, t);
    return landed;
  }

  private turn(to: number, dt: number, rate: number): void {
    const d = Math.atan2(Math.sin(to - this.root.rotation.y), Math.cos(to - this.root.rotation.y));
    this.root.rotation.y += d * ease(rate, dt);
  }

  private pose(dt: number, t: number): void {
    const k = t + this.phase;
    this.blink -= dt;
    if (this.blink < 0) this.blink = rand(1.5, 5);
    const mood = this.falling || this.holding ? 'oh' : (this.act && FACE[this.act.e]) || (this.locked ? 'joy' : this.feeling);
    this.face.geometry = this.kit.face(mood === 'smile' && this.blink < 0.12 ? 'blink' : mood);

    let up = 0.5;
    let wave = 0;
    let lean = 0;
    let spin = 0;
    if (this.act) {
      this.act.left -= dt;
      const { e } = this.act;
      if (e === 'wave') wave = 1;
      else if (e === 'love') { up = 1.5 + Math.sin(k * 9) * 0.3; lean = Math.sin(k * 5) * 0.16; }
      else if (e === 'laugh') { lean = Math.sin(k * 22) * 0.09; up = 0.9; }
      else if (e === 'wow') up = 2.7;
      else if (e === 'grr') { lean = Math.sin(k * 40) * 0.05; up = 1.2; }
      if (this.act.left <= 0) this.act = null;
    }
    if (this.dancing || this.act?.e === 'dance') {
      lean = Math.sin(k * 8) * 0.22;
      up = 1.9 + Math.sin(k * 8) * 0.9;
      spin = Math.sin(k * 4) * 0.5;
      this.hop(2.4);
    }
    if (this.locked) up = 2.5 + Math.sin(k * 6) * 0.15;
    if (this.falling) up = 2.9 + Math.sin(k * 30) * 0.3;

    if (this.spot) {
      this.spot.age += dt;
      const k = Math.min(1, this.spot.age / 0.26);
      this.spot.g.scale.setScalar(1 + 0.5 * (1 - k) ** 2);
      (this.spot.g.userData.tick as ((t: number) => void) | undefined)?.(t);
    }
    this.squash = Math.max(0, this.squash - dt * 2.4);
    const sq = Math.sin(this.squash * 14) * this.squash;
    const breath = Math.sin(k * 3) * 0.02;
    const stretch = clamp(this.vy * 0.025, -0.14, 0.16);
    this.body.scale.set(1 + sq * 0.6 - stretch * 0.5, 1 - sq + breath + stretch, 1 + sq * 0.6 - stretch * 0.5);
    this.body.rotation.z = lean;
    this.body.rotation.y = spin;
    const swing = this.walking ? Math.sin(k * 16) * 0.7 : 0;
    this.legs[0].rotation.x = -swing;
    this.legs[1].rotation.x = swing;
    this.arms[0].rotation.set(swing, 0, -up);
    this.arms[1].rotation.set(-swing, 0, wave ? 2.4 + Math.sin(k * 14) * 0.45 : up);
    if (this.holding) this.arms.forEach((a, i) => a.rotation.set(-1.35, 0, i ? -0.35 : 0.35));
    const spinner = this.hatMesh?.userData.spin as THREE.Object3D | undefined;
    if (spinner) spinner.rotation.y += dt * (this.walking || this.vy !== 0 ? 22 : 5);

    const shadow = this.root.userData.shadow as THREE.Mesh;
    const h = this.root.position.y - this.floor;
    shadow.position.y = 0.02 - h;
    shadow.visible = !this.falling && h < 6;
    shadow.scale.setScalar(clamp(1 - h * 0.14, 0.2, 1));
  }
}

/** Marshmallows are soft: walking into somebody bounces you both. */
export function bumpPeople(all: Character[], boop: () => void): void {
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i];
      const b = all[j];
      if (!a.walking && !b.walking) continue;
      const pa = a.root.position;
      const pb = b.root.position;
      const dx = pb.x - pa.x;
      const dz = pb.z - pa.z;
      const d = Math.hypot(dx, dz);
      if (d > 1.05 || d < 0.01) continue;
      const push = (1.05 - d) / 2 / d;
      pa.x -= dx * push;
      pa.z -= dz * push;
      pb.x += dx * push;
      pb.z += dz * push;
      if (Math.random() < 0.08) {
        (a.walking ? b : a).hop(3.2);
        boop();
      }
    }
  }
}
