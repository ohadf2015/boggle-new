/** Blocks people stand on: score pillars between rounds, the podium at the end. */
import * as THREE from 'three';
import type { Character } from './character';
import { dropMaterials, ease, type Bits, type Kit } from './kit';

interface Riser { mesh: THREE.Mesh; height: number; top: number }

/** A pillar comes up out of the floor at full length. Stretching a short one would stretch its corners and its ink line too. */
const LONG = 6;

export class Risers {
  readonly root = new THREE.Group();
  private readonly all = new Map<string, Riser>();

  constructor(private readonly kit: Kit) {}

  /** Put a block under this seat and let it grow to `height`. True when it is new or moved. */
  raise(id: string, color: string, at: { x: number; z: number }, height: number, size = 1, now = false): boolean {
    let r = this.all.get(id);
    const fresh = !r;
    if (!r) {
      const mesh = new THREE.Mesh(this.kit.box(size, LONG, size, 0.09, 4), this.kit.toon(color));
      this.kit.outline(mesh, 0.05);
      this.root.add(mesh);
      this.all.set(id, (r = { mesh, height, top: 0 }));
    }
    const moved = fresh || Math.abs(r.mesh.position.x - at.x) > 0.01 || Math.abs(r.mesh.position.z - at.z) > 0.01;
    r.height = height;
    r.mesh.position.x = at.x;
    r.mesh.position.z = at.z;
    if (now) r.top = height;
    return moved;
  }

  drop(id: string, bits?: Bits): void {
    const r = this.all.get(id);
    if (!r) return;
    const p = r.mesh.position;
    bits?.burst({ x: p.x, y: 0.4, z: p.z }, '#ffffff', 10, 3);
    this.root.remove(r.mesh);
    dropMaterials(r.mesh, this.kit);
    this.all.delete(id);
  }
  clear(bits?: Bits): void {
    for (const id of [...this.all.keys()]) this.drop(id, bits);
  }

  tick(dt: number, people: ReadonlyMap<string, Character>): void {
    for (const [id, r] of this.all) {
      r.top += (r.height - r.top) * ease(4, dt);
      r.mesh.position.y = r.top - LONG / 2;
      const c = people.get(id);
      if (c) c.floor = r.top;
    }
  }
}
