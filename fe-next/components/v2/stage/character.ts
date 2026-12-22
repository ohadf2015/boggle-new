/** The marshmallow people: body, hat, and everything they can do. */
import * as THREE from 'three';
import type { Emote, Look } from '@/shared/v2/types';
import { INK, SKINS, clamp, ease, rand, type Kit } from './kit';

type Mood = 'smile' | 'oh' | 'joy';

/** Hats sit at y = 1.3 on the body. Index is `Look.hat`; 0 wears none. */
function hat(kit: Kit, i: number): THREE.Group | null {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, line = 0.04) => {
    const m = new THREE.Mesh(geo, kit.toon(color));
    m.position.set(x, y, z);
    if (line) kit.outline(m, line);
    g.add(m);
    return m;
  };
  const ball = (r: number) => kit.geo(`ball${r}`, () => new THREE.SphereGeometry(r, 12, 10));
  switch (i) {
    case 1: { // party cone
      add(kit.geo('cone', () => new THREE.ConeGeometry(0.34, 0.72, 16)), '#ff5cab', 0, 0.34).rotation.z = -0.12;
      add(ball(0.12), '#ffd84d', 0.09, 0.74, 0, 0.03);
      break;
    }
    case 2: { // woolly hat
      add(kit.geo('dome', () => new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)), '#3fe3f2', 0, 0.02).scale.set(1, 0.85, 0.9);
      add(kit.geo('brim', () => new THREE.TorusGeometry(0.46, 0.1, 8, 20)), '#fff3da', 0, 0.02, 0, 0.03).rotation.x = Math.PI / 2;
      add(ball(0.14), '#fff3da', 0, 0.5, 0, 0.03);
      break;
    }
    case 3: { // propeller
      add(kit.geo('cap', () => new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), '#ffd84d').scale.y = 0.7;
      add(kit.geo('pin', () => new THREE.CylinderGeometry(0.03, 0.03, 0.22)), INK, 0, 0.38, 0, 0);
      const blade = add(kit.box(0.9, 0.05, 0.16, 0.02), '#ff6b6b', 0, 0.5, 0, 0.03);
      g.userData.spin = blade;
      break;
    }
    case 4: { // sprout
      add(kit.geo('stem', () => new THREE.CylinderGeometry(0.035, 0.045, 0.34)), '#7ad15a', 0, 0.15, 0, 0.025);
      for (const s of [-1, 1]) {
        const l = add(ball(0.2), '#a5ec5f', s * 0.2, 0.36, 0, 0.03);
        l.scale.set(1.15, 0.36, 0.7);
        l.rotation.z = s * 0.45;
      }
      break;
    }
    case 5: { // flower
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        add(ball(0.14), '#ff9ad0', 0.3 + Math.cos(a) * 0.19, 0.1 + Math.sin(a) * 0.19, 0.18, 0.03);
      }
      add(ball(0.13), '#ffd84d', 0.3, 0.1, 0.28, 0.03);
      break;
    }
    case 6: { // headphones
      const band = add(kit.geo('band', () => new THREE.TorusGeometry(0.62, 0.06, 8, 20, Math.PI)), INK, 0, -0.42, 0, 0);
      band.scale.y = 0.95;
      for (const s of [-1, 1]) add(kit.box(0.2, 0.42, 0.42, 0.09), '#ff8f3f', s * 0.62, -0.5, 0, 0.035);
      break;
    }
    case 7: { // chef
      add(kit.geo('chef', () => new THREE.CylinderGeometry(0.34, 0.3, 0.34, 16)), '#ffffff', 0, 0.14);
      for (const [x, z] of [[-0.2, 0.06], [0.2, 0.06], [0, -0.16], [0, 0.18]]) add(ball(0.22), '#ffffff', x, 0.42, z, 0.035);
      break;
    }
    default:
      return null;
  }
  g.position.y = 1.3;
  return g;
}

function crown(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  const gold = kit.toon('#ffd84d');
  const ring = new THREE.Mesh(kit.geo('ring', () => new THREE.CylinderGeometry(0.36, 0.33, 0.2, 14)), gold);
  kit.outline(ring, 0.04);
  g.add(ring);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    const p = new THREE.Mesh(kit.geo('point', () => new THREE.ConeGeometry(0.12, 0.3, 6)), gold);
    p.position.set(Math.sin(a) * 0.27, 0.2, Math.cos(a) * 0.27);
    kit.outline(p, 0.03);
    g.add(p);
  }
  g.position.y = 1.42;
  return g;
}

export class Character {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly skin: THREE.MeshToonMaterial;
  private readonly eyes = new THREE.Group();
  private readonly arms: THREE.Group[];
  private readonly smile: THREE.Mesh;
  private readonly oh: THREE.Mesh;
  private hatMesh: THREE.Group | null = null;
  private readonly crownMesh: THREE.Group;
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

  constructor(private readonly kit: Kit) {
    const { root, body } = this;
    root.add(body);
    this.skin = kit.toon('#ffffff');
    const shadow = new THREE.Mesh(kit.geo('shadow', () => new THREE.CircleGeometry(0.6, 20)), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.28, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);
    root.userData.shadow = shadow;

    const torso = new THREE.Mesh(kit.box(1.1, 1.12, 0.96, 0.3, 4), this.skin);
    torso.position.y = 0.74;
    kit.outline(torso, 0.05);
    body.add(torso, this.eyes);
    this.eyes.position.set(0, 0.86, 0.47);
    const white = kit.geo('hi', () => new THREE.SphereGeometry(0.045, 8, 6));
    const whiteMat = new THREE.MeshBasicMaterial({ color: '#fff' });
    const blush = new THREE.MeshBasicMaterial({ color: '#ff7fae', transparent: true, opacity: 0.8 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(kit.geo('eye', () => new THREE.SphereGeometry(0.125, 12, 10)), kit.ink);
      eye.scale.set(1, 1.2, 0.5);
      eye.position.x = s * 0.23;
      const hi = new THREE.Mesh(white, whiteMat);
      hi.position.set(s * 0.23 + 0.035, 0.06, 0.055);
      this.eyes.add(eye, hi);
      const cheek = new THREE.Mesh(kit.geo('cheek', () => new THREE.CircleGeometry(0.09, 14)), blush);
      cheek.scale.y = 0.65;
      cheek.position.set(s * 0.39, 0.69, 0.492);
      const foot = new THREE.Mesh(kit.geo('foot', () => new THREE.SphereGeometry(0.17, 10, 8)), this.skin);
      foot.position.set(s * 0.26, 0.13, 0.06);
      body.add(cheek, foot);
    }
    this.smile = new THREE.Mesh(kit.geo('smile', () => new THREE.TorusGeometry(0.1, 0.028, 6, 12, Math.PI)), kit.ink);
    this.smile.rotation.z = Math.PI;
    this.smile.position.set(0, 0.71, 0.485);
    this.oh = new THREE.Mesh(kit.geo('oh', () => new THREE.SphereGeometry(0.1, 10, 8)), kit.ink);
    this.oh.position.set(0, 0.63, 0.48);
    this.oh.visible = false;
    body.add(this.smile, this.oh);
    this.arms = [-1, 1].map((s) => {
      const p = new THREE.Group();
      p.position.set(s * 0.56, 0.82, 0);
      const a = new THREE.Mesh(kit.geo('arm', () => new THREE.CapsuleGeometry(0.1, 0.2, 3, 8)), this.skin);
      a.position.y = -0.15;
      p.add(a);
      body.add(p);
      return p;
    });
    this.crownMesh = crown(kit);
    this.crownMesh.visible = false;
    body.add(this.crownMesh);
  }

  wear(look: Look, champion: boolean): void {
    if (look.color !== this.look.color) this.skin.color.set(SKINS[look.color] ?? SKINS[0]);
    if (look.hat !== this.look.hat) {
      if (this.hatMesh) this.body.remove(this.hatMesh);
      this.hatMesh = hat(this.kit, look.hat);
      if (this.hatMesh) this.body.add(this.hatMesh);
      if (this.look.hat >= 0) this.squash = 0.35;
    }
    this.look = { ...look };
    this.crownMesh.visible = champion;
    if (this.hatMesh) this.hatMesh.visible = !champion;
  }

  mood(m: Mood): void {
    this.smile.visible = m !== 'oh';
    this.oh.visible = m === 'oh';
    this.oh.scale.set(1, 1.35, 0.4);
    this.smile.scale.setScalar(m === 'joy' ? 1.6 : 1);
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
    this.eyes.scale.set(1, this.blink < 0.12 ? 0.12 : 1, 1);
    if (this.oh.visible) this.eyes.scale.setScalar(1.25);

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

    this.squash = Math.max(0, this.squash - dt * 2.4);
    const sq = Math.sin(this.squash * 14) * this.squash;
    const breath = Math.sin(k * 3) * 0.02;
    const stretch = clamp(this.vy * 0.025, -0.14, 0.16);
    this.body.scale.set(1 + sq * 0.6 - stretch * 0.5, 1 - sq + breath + stretch, 1 + sq * 0.6 - stretch * 0.5);
    this.body.rotation.z = lean;
    this.body.rotation.y = spin;
    const swing = this.walking ? Math.sin(k * 16) * 0.7 : 0;
    this.arms[0].rotation.set(swing, 0, -up);
    this.arms[1].rotation.set(-swing, 0, wave ? 2.4 + Math.sin(k * 14) * 0.45 : up);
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
