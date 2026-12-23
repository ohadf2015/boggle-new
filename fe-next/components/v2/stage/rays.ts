/** The turning rays behind the winner, the way every LexiClash results screen has them. */
import * as THREE from 'three';
import { ease } from './kit';

const RAYS = 14;

export class Rays {
  readonly mesh: THREE.Mesh;
  private size = 0;

  constructor() {
    const p: number[] = [];
    for (let k = 0; k < RAYS; k++) {
      const a = (k / RAYS) * Math.PI * 2;
      const b = ((k + 0.5) / RAYS) * Math.PI * 2;
      p.push(0, 0, 0, Math.cos(a) * 30, Math.sin(a) * 30, 0, Math.cos(b) * 30, Math.sin(b) * 30, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#8a3a96', depthWrite: false }));
    // Behind everything on the cake, in front of the empty sky.
    this.mesh.renderOrder = -1;
    this.mesh.position.set(0, 3, -4.6);
    this.mesh.visible = false;
  }

  tick(dt: number, on: boolean): void {
    this.size += ((on ? 1 : 0) - this.size) * ease(on ? 5 : 8, dt);
    this.mesh.visible = this.size > 0.02;
    this.mesh.scale.setScalar(this.size);
    this.mesh.rotation.z += dt * 0.25;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
  }
}
