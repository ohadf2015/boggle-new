/** Many letters in one draw call, each with its own place and its own character. */
import * as THREE from 'three';
import { INK, type Kit } from './kit';

export class Glyphs {
  readonly mesh: THREE.InstancedMesh;
  private readonly cells: THREE.InstancedBufferAttribute;
  private readonly sheet: ReturnType<Kit['letterSheet']>;

  constructor(kit: Kit, most: number, size: number) {
    this.sheet = kit.letterSheet();
    const plane = new THREE.PlaneGeometry(size, size);
    this.cells = new THREE.InstancedBufferAttribute(new Float32Array(most * 2), 2);
    plane.setAttribute('cell', this.cells);
    this.mesh = new THREE.InstancedMesh(plane, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { map: { value: this.sheet.map }, ink: { value: new THREE.Color(INK) }, size: { value: new THREE.Vector2(...this.sheet.size) } },
      vertexShader: 'attribute vec2 cell; uniform vec2 size; varying vec2 u; void main() { u = cell + uv * size; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 ink; varying vec2 u; void main() { float a = texture2D(map, u).a; if (a < .03) discard; gl_FragColor = vec4(ink, a);\n#include <colorspace_fragment>\n}',
    }), most);
    this.mesh.frustumCulled = false;
  }

  set(n: number, at: THREE.Matrix4, ch?: string): void {
    this.mesh.setMatrixAt(n, at);
    if (ch !== undefined) this.cells.setXY(n, ...this.sheet.cell(ch));
  }

  /** Draw the first `n` of them. */
  done(n: number): void {
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.cells.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
