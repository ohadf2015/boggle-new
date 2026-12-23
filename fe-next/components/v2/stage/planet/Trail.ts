/** The mark on tiles I picked: a white frame in ink, joined to the next one. Land has a colour, never a frame. */
import * as THREE from 'three';
import { TILES } from '@/shared/v2/globe/grid';
import { INK } from '../kit';

const MOST = 24;
/** Each band runs between two sizes of the tile. */
const BANDS = [[0.72, 1.03, INK, 0.006], [0.79, 0.95, '#ffffff', 0.009]] as const;
const FLOATS = MOST * BANDS.length * 6 * 6 * 3;
const v3 = (v: readonly number[]) => new THREE.Vector3(v[0], v[1], v[2]);

export class Trail {
  static readonly COLOR = '#ffffff';
  readonly root = new THREE.Group();
  frames = 0;
  joints = 0;
  private readonly pos = new THREE.BufferAttribute(new Float32Array(FLOATS), 3);
  private readonly col = new THREE.BufferAttribute(new Float32Array(FLOATS), 3);
  private readonly geo = new THREE.BufferGeometry();
  private readonly skin = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  private readonly links = [[0.15, 0.085, INK], [0.11, 0.045, Trail.COLOR]].map(([w, h, color]) => new THREE.InstancedMesh(new THREE.PlaneGeometry(w as number, h as number), new THREE.MeshBasicMaterial({ color }), MOST));
  private readonly colors = BANDS.map((b) => new THREE.Color(b[2]));
  private readonly p = [0, 1, 2, 3].map(() => new THREE.Vector3());
  private readonly m = new THREE.Matrix4();

  constructor() {
    this.geo.setAttribute('position', this.pos);
    this.geo.setAttribute('color', this.col);
    const rims = new THREE.Mesh(this.geo, this.skin);
    this.root.add(rims, ...this.links);
    for (const o of this.root.children) o.frustumCulled = false;
    this.root.visible = false;
  }

  /** `top`: how far out the face of this tile is right now. */
  draw(path: readonly number[], top: (i: number) => number): void {
    this.root.visible = path.length > 0;
    this.frames = Math.min(path.length, MOST);
    this.joints = Math.max(0, this.frames - 1);
    if (!path.length) return;
    let k = 0;
    const [a, b, c, d] = this.p;
    for (const i of path.slice(0, MOST)) {
      const mid = v3(TILES[i].at);
      const ring = TILES[i].corners.map(v3);
      BANDS.forEach(([inner, outer, , rise], n) => ring.forEach((p, j) => {
        const q = ring[(j + 1) % ring.length];
        const r = top(i) + rise;
        const put = (out: THREE.Vector3, from: THREE.Vector3, s: number) => out.copy(from).lerp(mid, 1 - s).normalize().multiplyScalar(r);
        put(a, p, inner);
        put(b, p, outer);
        put(c, q, outer);
        put(d, q, inner);
        for (const v of [a, b, c, a, c, d]) {
          this.pos.setXYZ(k, v.x, v.y, v.z);
          this.col.setXYZ(k++, this.colors[n].r, this.colors[n].g, this.colors[n].b);
        }
      }));
    }
    this.geo.setDrawRange(0, k);
    this.pos.needsUpdate = true;
    this.col.needsUpdate = true;
    for (let n = 0; n < this.joints; n++) {
      const from = v3(TILES[path[n]].at);
      const to = v3(TILES[path[n + 1]].at);
      const out = from.clone().add(to).normalize();
      const x = to.sub(from).addScaledVector(out, -to.dot(out)).normalize();
      this.m.makeBasis(x, new THREE.Vector3().crossVectors(out, x), out);
      const r = Math.max(top(path[n]), top(path[n + 1]));
      this.links.forEach((l, z) => l.setMatrixAt(n, this.m.setPosition(out.x * (r + 0.012 + z * 0.004), out.y * (r + 0.012 + z * 0.004), out.z * (r + 0.012 + z * 0.004))));
    }
    for (const l of this.links) {
      l.count = this.joints;
      l.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    this.geo.dispose();
    this.skin.dispose();
    for (const l of this.links) {
      l.geometry.dispose();
      (l.material as THREE.Material).dispose();
      l.dispose();
    }
  }
}
