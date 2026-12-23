/** Shared bits of the 3D look: chunky toon shapes with a thick ink outline. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const INK = '#12121f';
export { SKINS } from './skins';
export const PARTY = ['#bfff00', '#ff5cab', '#3fe3f2', '#ffd84d', '#a78bff', '#ff8f3f'];

export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** The same easing speed on a 30 and a 120 frames-a-second phone. */
export const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
export const backOut = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What one stage draws with. Made per stage, so leaving the page frees all of it. */
export class Kit {
  readonly ramp: THREE.DataTexture;
  readonly ink = new THREE.MeshBasicMaterial({ color: INK });
  private readonly outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  private readonly geos = new Map<string, THREE.BufferGeometry>();
  private sheet: THREE.CanvasTexture | null = null;
  private letterMat: THREE.MeshBasicMaterial | null = null;
  private readonly cells = new Map<string, [number, number]>();

  constructor(private readonly font: string) {
    this.ramp = new THREE.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, THREE.RedFormat);
    this.ramp.minFilter = this.ramp.magFilter = THREE.NearestFilter;
    this.ramp.needsUpdate = true;
  }

  toon(color: THREE.ColorRepresentation, o: THREE.MeshToonMaterialParameters = {}): THREE.MeshToonMaterial {
    return new THREE.MeshToonMaterial({ color, gradientMap: this.ramp, ...o });
  }

  /** Build a shape once, use it everywhere. */
  geo<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
    let g = this.geos.get(key);
    if (!g) this.geos.set(key, (g = make()));
    return g as T;
  }

  box(w: number, h: number, d: number, r = 0.1, s = 2): THREE.BufferGeometry {
    return this.geo(`box${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, s, r));
  }

  outline(mesh: THREE.Mesh, t = 0.05): THREE.Mesh {
    const m = new THREE.Mesh(mesh.geometry, this.outlineMat);
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const s = mesh.geometry.boundingBox!.getSize(new THREE.Vector3());
    m.scale.set(1 + (2 * t) / s.x, 1 + (2 * t) / s.y, 1 + (2 * t) / s.z);
    mesh.add(m);
    return m;
  }

  /** All letters of both alphabets on one sheet. Redrawn once the web font arrives. */
  private drawLetters(): void {
    const chars = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...'אבגדהוזחטיכלמנסעפצקרשתםןץףך'];
    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 896;
    const x = cv.getContext('2d')!;
    const paint = () => {
      x.clearRect(0, 0, cv.width, cv.height);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `700 100px ${this.font}`;
      chars.forEach((c, i) => x.fillText(c, (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 70));
    };
    chars.forEach((c, i) => this.cells.set(c, [(i % 8) / 8, 1 - (Math.floor(i / 8) + 1) / 7]));
    paint();
    this.sheet = new THREE.CanvasTexture(cv);
    this.sheet.colorSpace = THREE.SRGBColorSpace;
    this.sheet.anisotropy = 4;
    this.letterMat = new THREE.MeshBasicMaterial({ map: this.sheet, color: INK, transparent: true, depthWrite: false });
    document.fonts?.load?.(`700 100px ${this.font}`, 'Aא').then(() => {
      if (!this.sheet) return;
      paint();
      this.sheet.needsUpdate = true;
    }, () => {});
  }

  /** The sheet of all letters, and where on it a letter sits: left and bottom, in parts of the sheet. */
  letterSheet(): { map: THREE.Texture; size: [number, number]; cell: (ch: string) => [number, number] } {
    if (!this.sheet) this.drawLetters();
    return { map: this.sheet!, size: [1 / 8, 1 / 7], cell: (ch) => this.cells.get(ch.toUpperCase()) ?? [7 / 8, 0] };
  }

  /** A rounded cube with its letter on every side. */
  block(ch: string, color: THREE.ColorRepresentation): THREE.Group {
    if (!this.sheet) this.drawLetters();
    const g = new THREE.Group();
    const body = new THREE.Mesh(this.box(1, 1, 1, 0.16), this.toon(color));
    g.add(body);
    this.outline(body, 0.055);
    const cell = this.cells.get(ch);
    if (cell) {
      const faces = this.geo(`letter${ch}`, () => {
        const parts: THREE.BufferGeometry[] = [];
        for (let i = 0; i < 6; i++) {
          const p = new THREE.PlaneGeometry(0.86, 0.86);
          const uv = p.attributes.uv as THREE.BufferAttribute;
          for (let k = 0; k < 4; k++) uv.setXY(k, cell[0] + uv.getX(k) / 8, cell[1] + uv.getY(k) / 7);
          p.translate(0, 0, 0.512);
          if (i < 4) p.rotateY((i * Math.PI) / 2);
          else p.rotateX(i === 4 ? -Math.PI / 2 : Math.PI / 2);
          parts.push(p);
        }
        return mergeGeometries(parts);
      });
      g.add(new THREE.Mesh(faces, this.letterMat!));
    }
    g.userData.body = body;
    return g;
  }

  dispose(): void {
    for (const g of this.geos.values()) g.dispose();
    this.geos.clear();
    this.ramp.dispose();
    this.ink.dispose();
    this.outlineMat.dispose();
    this.letterMat?.dispose();
    this.sheet?.dispose();
    this.sheet = null;
  }
}

/** Free materials of something taken off the stage; shapes belong to the kit. */
export function dropMaterials(root: THREE.Object3D, keep: Kit): void {
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (m && 'gradientMap' in m && (m as THREE.MeshToonMaterial).gradientMap === keep.ramp) m.dispose();
  });
}

interface Bit { life: number; max: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; g: number; s: number }

/** Confetti and dust. */
export class Bits {
  readonly mesh: THREE.InstancedMesh;
  private readonly bits: Bit[];
  private next = 0;
  private live = false;
  private readonly o = new THREE.Object3D();
  private readonly c = new THREE.Color();

  constructor(private readonly n = 220, private readonly size = 0.13, private readonly quiet = false) {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.35), new THREE.MeshBasicMaterial(), n);
    this.mesh.frustumCulled = false;
    this.bits = Array.from({ length: n }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, s: 0 }));
    this.o.scale.setScalar(0);
    this.o.updateMatrix();
    for (let i = 0; i < n; i++) {
      this.mesh.setMatrixAt(i, this.o.matrix);
      this.mesh.setColorAt(i, this.c);
    }
  }

  burst(at: { x: number; y: number; z: number }, colors: string | readonly string[], n = 12, speed = 3, gravity = -7, long = 1): void {
    const count = this.quiet ? Math.ceil(n / 4) : n;
    for (let k = 0; k < count; k++) {
      const b = this.bits[this.next];
      b.life = b.max = rand(0.5, 1.1) * long;
      b.g = gravity;
      b.s = this.size * rand(0.6, 1.5);
      const a = rand(0, Math.PI * 2);
      const e = rand(-0.4, 1);
      const r = Math.sqrt(1 - e * e);
      const v = speed * rand(0.4, 1);
      Object.assign(b, { x: at.x, y: at.y, z: at.z, vx: Math.cos(a) * r * v, vy: e * v, vz: Math.sin(a) * r * v });
      this.mesh.setColorAt(this.next, this.c.set(typeof colors === 'string' ? colors : colors[Math.floor(Math.random() * colors.length)]));
      this.next = (this.next + 1) % this.n;
    }
    this.mesh.instanceColor!.needsUpdate = true;
    this.live = true;
  }

  tick(dt: number): void {
    if (!this.live) return;
    this.live = false;
    this.bits.forEach((b, i) => {
      if (b.life <= 0) return;
      b.life -= dt;
      this.live = true;
      b.vy += b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      this.o.position.set(b.x, b.y, b.z);
      this.o.rotation.set(b.life * 9, b.life * 7, 0);
      this.o.scale.setScalar(Math.max(0, b.s * Math.min(1, (b.life / b.max) * 2)));
      this.o.updateMatrix();
      this.mesh.setMatrixAt(i, this.o.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
