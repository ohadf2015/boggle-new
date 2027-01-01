/** What a board stands on: a flashing dance floor in the arcade, the cobbles of the boss's castle, grass, or a beach at night. The cake sinks away while it is up. */
import * as THREE from 'three';
import { ease, type Kit } from './kit';

const COLS = 23;
const ROWS = 8;
const SIZE = 1.15;
/** Deep colours: the board in front is what should shine. */
const DANCE = ['#8d3a92', '#5136ae', '#2b6aa6', '#6d4fc0'].map((c) => new THREE.Color(c));
const DARK = new THREE.Color('#3a2a78');
const COBBLE = ['#2f7f86', '#276d78', '#3a939a'].map((c) => new THREE.Color(c));
const GRASS = ['#58b84a', '#4aa843', '#66c654'].map((c) => new THREE.Color(c));
const SAND = ['#b98f66', '#a98059', '#c79d72'].map((c) => new THREE.Color(c));
const LAVA = ['#8a2a4a', '#74203f', '#a5385a'].map((c) => new THREE.Color(c));

export type World = 'arcade' | 'castle' | 'lava' | 'garden' | 'beach';

const ROCKS = { castle: COBBLE, lava: LAVA, garden: GRASS, beach: SAND };

export class Ground {
  readonly mesh: THREE.InstancedMesh;
  world: World | null = null;
  private up = 0;

  /** `cake`: what stands there otherwise. */
  constructor(kit: Kit, private readonly cake: THREE.Object3D) {
    this.mesh = new THREE.InstancedMesh(kit.box(SIZE * 0.95, 0.6, SIZE * 0.95, 0.1, 4), kit.toon('#ffffff'), COLS * ROWS);
    this.mesh.position.z = 1.1;
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.lay('arcade');
  }

  /** Null: back to the cake. */
  set(world: World | null): void {
    if (world === this.world) return;
    if (world && (world === 'arcade') !== (this.world === 'arcade')) this.lay(world);
    this.world = world;
    if (world) this.paint(0);
  }

  private lay(world: World): void {
    const at = new THREE.Matrix4();
    for (let i = 0; i < COLS * ROWS; i++) {
      const c = i % COLS;
      const r = Math.floor(i / COLS);
      const bump = world === 'arcade' ? 0 : (((i * 37) % 11) / 11) * 0.22;
      this.mesh.setMatrixAt(i, at.makeTranslation((c - (COLS - 1) / 2) * SIZE, -0.42 + bump, (r - ROWS / 2) * SIZE));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  /** `beat` moves the lights on. */
  paint(beat: number): void {
    const { world } = this;
    if (!world) return;
    for (let i = 0; i < COLS * ROWS; i++) {
      const c = i % COLS;
      const r = Math.floor(i / COLS);
      const lit = (c + r) % 2 === 0;
      this.mesh.setColorAt(i, world === 'arcade' ? (lit ? DANCE[(c * 2 + r * 3 + Math.floor(beat / 3)) % 4] : DARK) : ROCKS[world][(i * 7) % 3]);
    }
    this.mesh.instanceColor!.needsUpdate = true;
  }

  tick(dt: number): void {
    this.up += ((this.world ? 1 : 0) - this.up) * ease(6, dt);
    if (this.up < 0.004) this.up = 0;
    this.mesh.visible = this.up > 0;
    this.mesh.position.y = (this.up - 1) * 9;
    this.cake.position.y = -9 * this.up;
    this.cake.visible = this.up < 0.98;
  }

  dispose(): void {
    this.mesh.dispose();
  }
}
