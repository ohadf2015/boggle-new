/** Home: a floating cake with one candle per round, and the lobby's letter cubes. */
import * as THREE from 'three';
import type { WarmView } from '@/shared/v2/types';
import { PARTY, backOut, dropMaterials, ease, rand, type Bits, type Kit } from './kit';

export const EDGE = 5.2;
const CANDLES = 5;

export class Island {
  readonly root = new THREE.Group();
  private readonly flames: THREE.Mesh[] = [];
  private lit = CANDLES;

  constructor(kit: Kit) {
    const disc = (r: number, r2: number, h: number, y: number, color: string, line = 0.07) => {
      const m = new THREE.Mesh(kit.geo(`disc${r},${r2},${h}`, () => new THREE.CylinderGeometry(r, r2, h, 96)), kit.toon(color));
      m.position.y = y;
      if (line) kit.outline(m, line);
      m.receiveShadow = true;
      this.root.add(m);
    };
    disc(EDGE, EDGE, 0.5, -0.25, '#86ead2', 0);
    disc(EDGE - 0.12, EDGE - 0.2, 0.9, -0.9, '#ffd39a', 0.05);
    disc(EDGE - 0.05, EDGE - 0.05, 0.26, -1.42, '#ff5cab', 0.05);
    disc(EDGE - 0.16, EDGE - 0.26, 0.9, -1.98, '#ffc27a', 0.05);
    disc(EDGE + 0.75, EDGE + 0.2, 0.26, -2.5, '#a78bff', 0.07);

    // Icing running down the side.
    const drip = kit.geo('drip', () => new THREE.CapsuleGeometry(0.34, 1, 8, 20));
    const drips = new THREE.InstancedMesh(drip, kit.toon('#86ead2'), 30);
    const o = new THREE.Object3D();
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const long = 0.5 + 0.55 * Math.abs(Math.sin(i * 2.3));
      o.position.set(Math.sin(a) * (EDGE - 0.12), -0.42 - long * 0.42, Math.cos(a) * (EDGE - 0.12));
      o.scale.set(1.1, long, 0.7);
      o.rotation.y = a;
      o.updateMatrix();
      drips.setMatrixAt(i, o.matrix);
    }
    drips.castShadow = drips.receiveShadow = true;
    this.root.add(drips);

    const sprinkle = kit.geo('sprinkle', () => new THREE.CapsuleGeometry(0.05, 0.2, 4, 10));
    const sprinkles = new THREE.InstancedMesh(sprinkle, kit.toon('#ffffff'), 90);
    const c = new THREE.Color();
    for (let i = 0; i < 90; i++) {
      const a = rand(0, Math.PI * 2);
      const r = Math.sqrt(rand(0.05, 1)) * (EDGE - 0.4);
      o.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
      o.rotation.set(Math.PI / 2, 0, rand(0, 3));
      o.scale.setScalar(1);
      o.updateMatrix();
      sprinkles.setMatrixAt(i, o.matrix);
      sprinkles.setColorAt(i, c.set(PARTY[i % PARTY.length]));
    }
    sprinkles.castShadow = true;
    this.root.add(sprinkles);

    for (let i = 0; i < CANDLES; i++) {
      const a = Math.PI + (i - 2) * 0.3;
      const g = new THREE.Group();
      g.position.set(Math.sin(a) * (EDGE - 0.45), 0, Math.cos(a) * (EDGE - 0.45));
      const wax = new THREE.Mesh(kit.geo('wax', () => new THREE.CylinderGeometry(0.13, 0.13, 1, 24)), kit.toon(PARTY[i]));
      wax.position.y = 0.5;
      kit.outline(wax, 0.045);
      const flame = new THREE.Mesh(kit.geo('flame', () => new THREE.SphereGeometry(0.16, 18, 16)), new THREE.MeshBasicMaterial({ color: '#ffd84d' }));
      flame.position.y = 1.24;
      g.add(wax, flame);
      this.flames.push(flame);
      this.root.add(g);
    }
  }

  /** How many candles still burn: one goes out with every round played. */
  light(n: number, bits?: Bits): void {
    for (let i = n; i < this.lit; i++) {
      const p = this.flames[i].getWorldPosition(new THREE.Vector3());
      bits?.burst(p, ['#d8d3ee', '#ffffff'], 8, 1, 1.5);
    }
    this.lit = n;
  }

  tick(dt: number, t: number): void {
    this.root.position.y = Math.sin(t * 0.7) * 0.06;
    this.flames.forEach((f, i) => {
      const on = i < this.lit ? 1 : 0;
      const s = f.scale.x + (on - f.scale.x) * ease(8, dt);
      f.scale.set(s, s * (1.5 + Math.sin(t * 11 + i * 2) * 0.16), s);
      f.visible = s > 0.02;
    });
  }
}

interface Cube {
  mesh: THREE.Group;
  from: THREE.Vector3;
  to: THREE.Vector3 | null;
  t: number;
  born: number;
}

/** The lobby word: cubes on the floor, and the row above the candles they fly to. */
export class WordToy {
  readonly root = new THREE.Group();
  private readonly loose = new Map<number, Cube>();
  private slots: { ghost: THREE.Mesh; cube: Cube | null; pos: THREE.Vector3 }[] = [];
  private word = '';
  private key = '';
  private cheer = 0;

  constructor(private readonly kit: Kit, private readonly bits: Bits) {}

  /** Letters still on the floor, for walking into. */
  get letters(): Iterable<[number, THREE.Vector3]> {
    return [...this.loose].map(([id, c]) => [id, c.mesh.position] as [number, THREE.Vector3]);
  }

  sync(w: WarmView | null, rtl: boolean, t: number): void {
    this.root.visible = !!w;
    if (!w) return;
    const key = `${w.built}:${w.word}`;
    if (key !== this.key) this.deal(w, rtl, key);
    const there = new Set(w.letters.map((l) => l.id));
    for (const l of w.letters) {
      if (this.loose.has(l.id)) continue;
      const mesh = this.kit.block(l.ch, PARTY[l.id % PARTY.length]);
      mesh.scale.setScalar(0.001);
      mesh.position.set(l.x, 0.6, l.z);
      this.root.add(mesh);
      this.loose.set(l.id, { mesh, from: mesh.position.clone(), to: null, t: 0, born: t + rand(0, 0.5) });
    }
    // Letters that are gone without a flight (we joined late, or missed the message).
    for (const [id, cube] of this.loose) {
      if (there.has(id)) continue;
      this.loose.delete(id);
      this.remove(cube.mesh);
    }
    w.got.forEach((got, i) => {
      const slot = this.slots[i];
      if (!got || !slot || slot.cube) return;
      const mesh = this.kit.block([...w.word][i], PARTY[i % PARTY.length]);
      mesh.position.copy(slot.pos);
      this.root.add(mesh);
      slot.cube = { mesh, from: slot.pos.clone(), to: slot.pos, t: 1, born: 0 };
    });
  }

  private deal(w: WarmView, rtl: boolean, key: string): void {
    for (const s of this.slots) {
      this.remove(s.ghost);
      if (s.cube) this.remove(s.cube.mesh);
    }
    for (const c of this.loose.values()) this.remove(c.mesh);
    this.loose.clear();
    this.key = key;
    this.word = w.word;
    this.cheer = 0;
    const n = [...w.word].length;
    this.slots = Array.from({ length: n }, (_, i) => {
      const x = (i - (n - 1) / 2) * 1.18 * (rtl ? -1 : 1);
      const pos = new THREE.Vector3(x, 2.75, -4.4);
      const ghost = new THREE.Mesh(this.kit.box(1, 1, 1, 0.16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false }));
      ghost.position.copy(pos);
      this.root.add(ghost);
      return { ghost, cube: null, pos };
    });
  }

  /** Somebody picked this one up: fly it home. */
  fly(ch: string, slot: number, x: number, z: number): void {
    const target = this.slots[slot];
    if (!target || target.cube) return;
    let cube: Cube | undefined;
    for (const [id, c] of this.loose) {
      if (Math.hypot(c.from.x - x, c.from.z - z) < 0.05) {
        cube = c;
        this.loose.delete(id);
        break;
      }
    }
    const mesh = cube?.mesh ?? this.kit.block(ch, PARTY[slot % PARTY.length]);
    if (!cube) {
      mesh.position.set(x, 0.6, z);
      this.root.add(mesh);
    }
    target.cube = { mesh, from: mesh.position.clone(), to: target.pos, t: 0, born: 0 };
    this.bits.burst({ x, y: 0.7, z }, PARTY, 10, 3);
  }

  /** The word is done. */
  party(): void {
    this.cheer = 2.4;
    for (const s of this.slots) this.bits.burst(s.pos, PARTY, 14, 4.5, -6);
  }

  tick(dt: number, t: number): void {
    if (!this.root.visible) return;
    this.cheer = Math.max(0, this.cheer - dt);
    for (const c of this.loose.values()) {
      const age = (t - c.born) / 0.4;
      c.mesh.scale.setScalar(0.72 * (age <= 0 ? 0.001 : age >= 1 ? 1 : Math.max(0.001, backOut(age))));
      c.mesh.position.y = 0.62 + Math.sin(t * 2.4 + c.from.x * 2) * 0.12;
      c.mesh.rotation.y = t * 0.9 + c.from.z;
    }
    this.slots.forEach((s, i) => {
      const c = s.cube;
      s.ghost.visible = !c;
      if (!c?.to) return;
      if (c.t < 1) {
        c.t = Math.min(1, c.t + dt / 0.6);
        const k = c.t * c.t * (3 - 2 * c.t);
        c.mesh.position.lerpVectors(c.from, c.to, k);
        c.mesh.position.y += Math.sin(k * Math.PI) * 1.6;
        c.mesh.rotation.y = (1 - k) * 9;
        c.mesh.scale.setScalar(0.72 + 0.28 * k);
        if (c.t === 1) this.bits.burst(c.to, '#ffffff', 8, 2.5);
        return;
      }
      c.mesh.rotation.y = this.cheer > 0 ? this.cheer * 5 : 0;
      c.mesh.position.y = c.to.y + (this.cheer > 0 ? Math.abs(Math.sin(t * 9 + i * 0.7)) * 0.7 : Math.sin(t * 2 + i * 0.6) * 0.06);
      c.mesh.scale.setScalar(1);
    });
  }

  private remove(o: THREE.Object3D): void {
    this.root.remove(o);
    dropMaterials(o, this.kit);
    if (o instanceof THREE.Mesh && !(o.material as THREE.Material).userData.kit) (o.material as THREE.Material).dispose();
  }
}
