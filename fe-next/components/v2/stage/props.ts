/** Scenery is many small shapes that never move on their own: collected here, drawn in one go. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Spot = [x: number, y: number, z: number];

export class Props {
  private readonly parts: THREE.BufferGeometry[] = [];
  private readonly o = new THREE.Object3D();
  private readonly c = new THREE.Color();

  /** `glow` above 1 makes a window or a screen look lit. */
  add(g: THREE.BufferGeometry, color: THREE.ColorRepresentation, at: Spot, turn: Spot = [0, 0, 0], size: number | Spot = 1, glow = 1): this {
    const flat = g.index ? g.toNonIndexed() : g;
    flat.deleteAttribute('uv');
    this.o.position.set(...at);
    this.o.rotation.set(...turn);
    if (typeof size === 'number') this.o.scale.setScalar(size);
    else this.o.scale.set(...size);
    this.o.updateMatrix();
    flat.applyMatrix4(this.o.matrix);
    this.c.set(color).multiplyScalar(glow);
    const n = flat.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) this.c.toArray(col, i * 3);
    flat.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.parts.push(flat);
    return this;
  }

  box(w: number, h: number, d: number, color: THREE.ColorRepresentation, at: Spot, turn?: Spot, glow?: number): this {
    return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.16, w / 4, h / 4, d / 4)), color, at, turn, 1, glow);
  }
  ball(r: number, color: THREE.ColorRepresentation, at: Spot, size?: Spot, glow?: number): this {
    return this.add(new THREE.SphereGeometry(r, 22, 16), color, at, undefined, size, glow);
  }
  tube(top: number, bottom: number, h: number, color: THREE.ColorRepresentation, at: Spot, turn?: Spot): this {
    return this.add(new THREE.CylinderGeometry(top, bottom, h, 28), color, at, turn);
  }

  mesh(mat: THREE.Material): THREE.Mesh {
    const m = new THREE.Mesh(mergeGeometries(this.parts)!, mat);
    for (const p of this.parts) p.dispose();
    this.parts.length = 0;
    return m;
  }
}
