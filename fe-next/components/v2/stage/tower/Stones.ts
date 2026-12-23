/** Stones in the air: from my tower to whoever leads, or from them to me. */
import * as THREE from 'three';
import type { Kit } from '../kit';

const MOST = 12;
const AIR = 0.55;
interface Flight { from: THREE.Vector3; to: THREE.Vector3; at: number; hit?: () => void }

export class Stones {
  readonly root = new THREE.Group();
  private readonly free: THREE.Group[] = [];
  private readonly out = new Map<THREE.Group, Flight>();
  private t = 0;

  constructor(kit: Kit) {
    const mat = kit.toon('#6f7690');
    for (let i = 0; i < MOST; i++) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(kit.box(0.42, 0.42, 0.42, 0.1), mat);
      kit.outline(m, 0.04);
      g.add(m);
      g.visible = false;
      this.root.add(g);
      this.free.push(g);
    }
  }

  throw(from: THREE.Vector3, to: THREE.Vector3, n: number, hit: () => void): void {
    for (let i = 0; i < n; i++) {
      const g = this.free.pop();
      if (!g) return;
      this.out.set(g, { from: from.clone(), to: to.clone(), at: this.t + i * 0.09, hit: i === 0 ? hit : undefined });
    }
  }

  tick(t: number): void {
    this.t = t;
    for (const [g, f] of this.out) {
      const k = (t - f.at) / AIR;
      g.visible = k >= 0;
      if (k < 0) continue;
      if (k >= 1) {
        f.hit?.();
        g.visible = false;
        this.out.delete(g);
        this.free.push(g);
        continue;
      }
      g.position.lerpVectors(f.from, f.to, k);
      g.position.y += Math.sin(k * Math.PI) * 1.5;
      g.position.z += Math.sin(k * Math.PI) * 1.2;
      g.rotation.set(k * 9, k * 7, 0);
    }
  }

  clear(): void {
    for (const g of this.out.keys()) {
      g.visible = false;
      this.free.push(g);
    }
    this.out.clear();
  }
}
