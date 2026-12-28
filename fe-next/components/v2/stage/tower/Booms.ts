/** The comic-book bang behind a burst: a spiky star that jumps out, and a ring that runs away from it. */
import * as THREE from 'three';
import { INK, clamp, rand, type Kit } from '../kit';

const MOST = 14;
const LIFE = 0.42;
/** Size and colours by what went off. */
const LOOK: Record<string, { size: number; star: string; heart: string }> = {
  '.': { size: 0.72, star: '#bfff00', heart: '#ffffff' },
  b: { size: 1.75, star: '#ff7a2a', heart: '#ffd84d' },
  g: { size: 1.3, star: '#ff5cab', heart: '#ffe3f3' },
  d: { size: 1.05, star: '#8f6bff', heart: '#e6dcff' },
  s: { size: 1, star: '#9aa3c0', heart: '#ffffff' },
};

interface Boom { g: THREE.Group; parts: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[]; age: number; size: number }

export class Booms {
  readonly root = new THREE.Group();
  private readonly all: Boom[];
  private next = 0;

  constructor(kit: Kit) {
    const star = kit.geo('boom', () => spiky(11, 0.62));
    const ring = kit.geo('boomRing', () => new THREE.RingGeometry(0.91, 1, 48));
    this.all = Array.from({ length: MOST }, () => {
      const g = new THREE.Group();
      const make = (geo: THREE.BufferGeometry, z: number, order: number) => {
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false }));
        m.position.z = z;
        m.renderOrder = order;
        g.add(m);
        return m;
      };
      const parts = [make(ring, 0, 4), make(star, 0.01, 5), make(star, 0.02, 6), make(star, 0.03, 7)];
      g.visible = false;
      this.root.add(g);
      return { g, parts, age: LIFE, size: 1 };
    });
  }

  /** `kind`: the block that burst. */
  go(at: THREE.Vector3, kind: string): void {
    const look = LOOK[kind] ?? LOOK['.'];
    // The big one stays on top: small puffs do not take its place.
    const b = this.all[this.next++ % MOST];
    b.age = 0;
    b.size = look.size;
    b.g.visible = true;
    b.g.position.copy(at);
    b.g.position.z += 0.5;
    b.g.rotation.z = rand(0, 1);
    [look.star, INK, look.star, look.heart].forEach((c, i) => b.parts[i].material.color.set(c));
  }

  tick(dt: number): void {
    for (const b of this.all) {
      if (!b.g.visible) continue;
      b.age += dt / (b.size > 1.2 ? 1.35 : 1);
      const t = clamp(b.age / LIFE, 0, 1);
      if (t >= 1) { b.g.visible = false; continue; }
      const out = 1 - (1 - t) ** 3;
      const fade = clamp((1 - t) * 2.2, 0, 1);
      const [ring, ink, star, heart] = b.parts;
      ring.scale.setScalar(b.size * (0.5 + out * 1.1));
      ring.material.opacity = fade * 0.9;
      ink.scale.setScalar(b.size * (0.35 + out * 0.62) + 0.07);
      star.scale.setScalar(b.size * (0.35 + out * 0.62));
      heart.scale.setScalar(b.size * (0.32 + out * 0.36) * (1 - t * 0.4));
      for (const m of [ink, star, heart]) m.material.opacity = fade;
    }
  }

  clear(): void {
    for (const b of this.all) b.g.visible = false;
  }
  dispose(): void {
    for (const b of this.all) for (const m of b.parts) m.material.dispose();
  }
}

function spiky(points: number, inner: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2;
    const r = i % 2 ? inner : 0.88 + ((i * 7) % 5) * 0.06;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ShapeGeometry(s);
}
