/** The treasure of Word Hunt: it jumps out of the sand, rattles, and flies open. */
import * as THREE from 'three';
import { backOut, clamp, type Bits, type Kit } from '../kit';

const WOOD = '#a8602f';
const BAND = '#ffc93c';
const W = 1.9;
const D = 1.2;

export class Chest {
  readonly root = new THREE.Group();
  private readonly lid = new THREE.Group();
  private readonly gold = new THREE.Group();
  /** Seconds since it came up; below 0 it is not there. */
  private since = -1;
  private full = true;
  private open = false;
  private rain = 0;
  private readonly at = new THREE.Vector3();

  constructor(kit: Kit, private readonly bits: Bits, halo: THREE.Texture, private readonly sound: { rattle: () => void; open: (full: boolean) => void }) {
    const wood = kit.toon(WOOD);
    const band = kit.toon(BAND, { roughness: 0.3 });
    const add = (to: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, line = 0.05) => {
      const m = new THREE.Mesh(kit.box(w, h, d, 0.1, 5), mat);
      m.position.set(x, y, z);
      if (line) kit.outline(m, line);
      to.add(m);
    };
    add(this.root, W, 0.8, D, 0, 0.4, 0, wood);
    for (const s of [-1, 1]) add(this.root, 0.24, 0.86, D + 0.08, s * 0.62, 0.41, 0, band, 0.04);
    // The lid turns round its back edge.
    this.lid.position.set(0, 0.8, -D / 2);
    const top = new THREE.Mesh(kit.geo('chestLid', () => new THREE.CylinderGeometry(D / 2, D / 2, W, 28, 1, false, 0, Math.PI).rotateZ(Math.PI / 2)), wood);
    top.position.z = D / 2;
    top.scale.y = 0.8;
    kit.outline(top, 0.05);
    this.lid.add(top);
    // What you see of the lid once it is open.
    add(this.lid, W - 0.06, 0.1, D - 0.06, 0, -0.03, D / 2, kit.toon('#5f3319'), 0);
    for (const s of [-1, 1]) {
      const b = new THREE.Mesh(kit.geo('chestBand', () => new THREE.CylinderGeometry(D / 2 + 0.05, D / 2 + 0.05, 0.24, 28, 1, false, 0, Math.PI).rotateZ(Math.PI / 2)), band);
      b.position.set(s * 0.62, 0, D / 2);
      b.scale.y = 0.8;
      this.lid.add(b);
    }
    add(this.lid, 0.36, 0.42, 0.16, 0, -0.02, D + 0.03, band, 0.045);
    this.root.add(this.lid);
    const coin = kit.geo('coin', () => new THREE.CylinderGeometry(0.17, 0.17, 0.06, 20));
    const shiny = kit.toon('#ffd84d', { roughness: 0.22 });
    for (let i = 0; i < 16; i++) {
      const c = new THREE.Mesh(coin, shiny);
      const a = i * 2.4;
      const r = Math.sqrt(i / 16) * 0.72;
      c.position.set(Math.cos(a) * r, 0.78 + (1 - r) * 0.3, Math.sin(a) * r * 0.5);
      c.rotation.set(Math.sin(i * 3) * 0.9, 0, Math.cos(i * 5) * 0.9);
      this.gold.add(c);
    }
    const light = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: '#ffd84d', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.45 }));
    light.position.set(0, 1.35, -0.1);
    light.scale.setScalar(3.8);
    this.gold.add(light);
    this.root.add(this.gold);
    this.root.visible = false;
  }

  /** `full`: somebody found the word. Otherwise there is only dust in it. */
  rise(full: boolean): void {
    this.since = 0;
    this.full = full;
    this.open = false;
    this.root.visible = true;
  }
  hide(): void {
    this.since = -1;
    this.root.visible = false;
  }
  get up(): boolean {
    return this.since >= 0;
  }

  tick(dt: number, t: number): void {
    if (this.since < 0) return;
    this.since += dt;
    const s = this.since;
    const k = clamp(s / 0.4, 0, 1);
    this.root.scale.setScalar(Math.max(0.01, backOut(k)));
    // It rattles just before it opens.
    const shake = s > 0.45 && s < 0.95 ? Math.sin(t * 60) * 0.06 : 0;
    this.root.rotation.z = shake;
    if (s > 0.45 && s - dt <= 0.45) this.sound.rattle();
    const open = clamp((s - 0.95) / 0.28, 0, 1);
    this.lid.rotation.x = -backOut(open) * 1.95 * (open ? 1 : 0);
    this.gold.visible = this.full && open > 0;
    if (open && !this.open) {
      this.open = true;
      this.rain = this.full ? 1.5 : 0;
      this.sound.open(this.full);
      this.root.getWorldPosition(this.at);
      this.at.y += 1;
      this.bits.burst(this.at, this.full ? ['#ffd84d', '#fff6a8', '#ffb52e'] : ['#d9d2c4', '#a59a8c'], this.full ? 46 : 18, this.full ? 7 : 2.4, this.full ? -9 : -2);
    }
    if (this.rain > 0) {
      this.rain -= dt;
      if (Math.random() < dt * 14) this.bits.burst(this.at, ['#ffd84d', '#fff6a8'], 5, 6, -9);
    }
  }
}
