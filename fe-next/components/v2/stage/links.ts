/** What a word under a finger looks like on any board: a link over every seam, and a frame where the arrow keys are. */
import * as THREE from 'three';
import { INK, type Kit } from './kit';

const MOST = 10;
interface At { x: number; y: number; z: number }

export class Links {
  readonly root = new THREE.Group();
  private readonly links: THREE.InstancedMesh;
  private readonly edge: THREE.InstancedMesh;
  private readonly ring = cursorRing();
  private readonly o = new THREE.Object3D();
  private readonly want = new THREE.Vector3();
  private far = true;

  constructor(kit: Kit) {
    this.links = new THREE.InstancedMesh(kit.box(0.22, 0.13, 0.1, 0.045), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MOST);
    this.edge = new THREE.InstancedMesh(kit.box(0.3, 0.21, 0.08, 0.045), new THREE.MeshBasicMaterial({ color: INK }), MOST);
    for (const m of [this.links, this.edge]) m.frustumCulled = false;
    this.root.add(this.edge, this.links, this.ring);
  }

  /** The order stays readable and no letter is covered. */
  draw(path: readonly At[]): void {
    const n = Math.max(0, Math.min(MOST, path.length - 1));
    for (let k = 0; k < n; k++) {
      const [a, b] = [path[k], path[k + 1]];
      this.o.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, Math.max(a.z, b.z));
      this.o.rotation.set(0, 0, Math.atan2(b.y - a.y, b.x - a.x));
      this.o.updateMatrix();
      this.links.setMatrixAt(k, this.o.matrix);
      this.edge.setMatrixAt(k, this.o.matrix);
    }
    for (const m of [this.links, this.edge]) {
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
    }
  }

  /** The place under the arrow keys, or null. */
  point(at: At | null, t: number): void {
    this.ring.visible = !!at;
    if (at) {
      this.want.set(at.x, at.y, at.z);
      if (this.far) this.ring.position.copy(this.want);
      else this.ring.position.lerp(this.want, 0.35);
      this.ring.scale.setScalar(1 + Math.sin(t * 7) * 0.03);
    }
    this.far = !at;
  }

  dispose(): void {
    for (const m of [this.links, this.edge]) {
      m.dispose();
      (m.material as THREE.Material).dispose();
    }
    for (const m of this.ring.children as THREE.Mesh[]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  }
}

/** A thick white frame with an ink edge. */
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
