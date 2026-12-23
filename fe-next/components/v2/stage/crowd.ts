/**
 * The crowd of 1,000. One draw call: the phone's graphics chip works out who
 * bounces, arrives and leaves, so a thousand of them cost about as much as one.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { INK, SKINS, rand, type Kit } from './kit';

export const CROWD_SIZE = 1000;
const NEVER = 1e6;

/** A tiny marshmallow face, light enough to draw a thousand times. */
function person(): THREE.BufferGeometry {
  const paint = (g: THREE.BufferGeometry, color: string) => {
    const c = new THREE.Color(color);
    const n = g.attributes.position.count;
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
    g.deleteAttribute('uv');
    return g.index ? g.toNonIndexed() : g;
  };
  const body = new THREE.CapsuleGeometry(0.36, 0.26, 3, 9);
  body.translate(0, 0.5, 0);
  // The dark rim: the same shape turned inside out and a little bigger.
  const rim = new THREE.CapsuleGeometry(0.42, 0.26, 2, 9);
  rim.translate(0, 0.5, 0);
  const idx = rim.index!;
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i);
    idx.setX(i, idx.getX(i + 1));
    idx.setX(i + 1, a);
  }
  const parts = [paint(body, '#ffffff'), paint(rim, INK)];
  for (const s of [-1, 1]) {
    const eye = new THREE.SphereGeometry(0.07, 6, 5);
    eye.scale(1, 1.3, 0.6);
    eye.translate(s * 0.13, 0.62, 0.33);
    parts.push(paint(eye, INK));
  }
  return mergeGeometries(parts);
}

export class CrowdStand {
  readonly root = new THREE.Group();
  private readonly mesh: THREE.InstancedMesh;
  private readonly steps: THREE.InstancedMesh;
  private readonly geo: THREE.BufferGeometry;
  private readonly time = { value: 0 };
  private readonly hype = { value: 0.3 };
  private readonly joinAt: THREE.InstancedBufferAttribute;
  private readonly leaveAt: THREE.InstancedBufferAttribute;
  /** A shuffled list: who leaves first. */
  private readonly order: number[];
  private here = 0;
  private cols = 0;
  /** Depth and height of the whole stand, for the camera. */
  size = { w: 1, h: 1, d: 1 };

  constructor(kit: Kit) {
    this.geo = person();
    const attr = (v: number) => new THREE.InstancedBufferAttribute(new Float32Array(CROWD_SIZE).fill(v), 1);
    this.joinAt = attr(NEVER);
    this.leaveAt = attr(NEVER);
    const seed = attr(0);
    for (let i = 0; i < CROWD_SIZE; i++) seed.setX(i, Math.random());
    this.geo.setAttribute('aJoin', this.joinAt);
    this.geo.setAttribute('aLeave', this.leaveAt);
    this.geo.setAttribute('aSeed', seed);

    const mat = kit.toon('#ffffff', { vertexColors: true });
    const glaze = mat.onBeforeCompile;
    mat.customProgramCacheKey = () => 'crowd';
    mat.onBeforeCompile = (s, r) => {
      glaze.call(mat, s, r);
      s.uniforms.uTime = this.time;
      s.uniforms.uHype = this.hype;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aJoin; attribute float aLeave; attribute float aSeed; uniform float uTime; uniform float uHype;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float tIn = clamp((uTime - aJoin) / .42, 0., 1.);
          float grow = tIn <= 0. ? 0. : 1. + 2.7 * pow(tIn - 1., 3.) + 1.7 * pow(tIn - 1., 2.);
          float tOut = max(0., uTime - aLeave);
          float beat = abs(sin(uTime * (4. + aSeed * 2.5) + aSeed * 40.));
          transformed.y *= 1. - .12 * uHype * (1. - beat);
          transformed *= grow * (1. - smoothstep(.55, 1.15, tOut));
          float spin = tOut * (6. + aSeed * 8.) * (aSeed > .5 ? 1. : -1.);
          transformed.xy = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * transformed.xy;
          transformed.y += beat * uHype * .55;
          transformed += tOut > 0. ? vec3((aSeed - .5) * 9. * tOut, 8. * tOut - 13. * tOut * tOut, (2. + aSeed * 5.) * tOut) : vec3(0.);`);
    };
    this.mesh = new THREE.InstancedMesh(this.geo, mat, CROWD_SIZE);
    this.mesh.frustumCulled = false;
    const c = new THREE.Color();
    for (let i = 0; i < CROWD_SIZE; i++) this.mesh.setColorAt(i, c.set(SKINS[Math.floor(Math.random() * SKINS.length)]));
    this.steps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), kit.toon('#ffffff'), 64);
    this.steps.frustumCulled = false;
    this.steps.receiveShadow = true;
    this.root.add(this.steps, this.mesh);
    this.order = Array.from({ length: CROWD_SIZE }, (_, i) => i);
    this.shuffle();
  }

  private shuffle(): void {
    for (let i = CROWD_SIZE - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
    }
  }

  /** Narrow and tall on a phone, wide and low on a desktop. */
  layout(aspect: number): void {
    const cols = Math.round(Math.min(52, Math.max(25, 25 + (aspect - 0.45) * 24)));
    if (cols === this.cols) return;
    this.cols = cols;
    const rows = Math.ceil(CROWD_SIZE / cols);
    const gap = 0.47;
    const deep = 0.42;
    const rise = 0.27;
    const o = new THREE.Object3D();
    o.scale.setScalar(0.5);
    for (let i = 0; i < CROWD_SIZE; i++) {
      const r = Math.floor(i / cols);
      const inRow = r === rows - 1 ? CROWD_SIZE - cols * (rows - 1) : cols;
      const x = ((i % cols) - (inRow - 1) / 2) * gap + (r % 2 ? gap / 4 : -gap / 4);
      o.position.set(x + rand(-0.04, 0.04), r * rise, -r * deep);
      o.rotation.y = -x * 0.03 + rand(-0.1, 0.1);
      o.updateMatrix();
      this.mesh.setMatrixAt(i, o.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    const s = new THREE.Object3D();
    const width = cols * gap + 0.9;
    for (let r = 0; r < 64; r++) {
      const on = r < rows;
      s.scale.set(on ? width : 0, on ? 0.9 : 0, on ? deep * 1.02 : 0);
      s.position.set(0, r * rise - 0.45, -r * deep);
      s.updateMatrix();
      this.steps.setMatrixAt(r, s.matrix);
      this.steps.setColorAt(r, new THREE.Color(r % 2 ? '#5b4db0' : '#4d40a0'));
    }
    this.steps.instanceMatrix.needsUpdate = true;
    this.steps.instanceColor!.needsUpdate = true;
    this.size = { w: width, h: rows * rise + 0.8, d: rows * deep };
  }

  get count(): number {
    return this.here;
  }

  /** Everybody takes their place, in a wave from the front. */
  fill(quick = false): void {
    this.shuffle();
    for (let i = 0; i < CROWD_SIZE; i++) {
      const row = Math.floor(i / Math.max(1, this.cols));
      this.joinAt.setX(i, this.time.value + (quick ? 0 : row * 0.035 + rand(0, 0.25)));
      this.leaveAt.setX(i, NEVER);
    }
    this.joinAt.needsUpdate = this.leaveAt.needsUpdate = true;
    this.here = CROWD_SIZE;
  }

  /** Send people home until this many are left. `at` once for a view that joins late. */
  leaveUntil(left: number, quick = false): void {
    if (left >= this.here) return;
    for (let k = CROWD_SIZE - this.here; k < CROWD_SIZE - left; k++) {
      this.leaveAt.setX(this.order[k], quick ? -10 : this.time.value + rand(0, 0.3));
    }
    this.leaveAt.needsUpdate = true;
    this.here = left;
  }

  clear(): void {
    this.joinAt.array.fill(NEVER);
    this.joinAt.needsUpdate = true;
    this.here = 0;
  }

  /** 0 bored, 1 wild. */
  setHype(v: number): void {
    this.hype.value = v;
  }
  tick(t: number): void {
    this.time.value = t;
    this.mesh.visible = this.here > 0 || this.root.visible;
  }

  dispose(): void {
    this.geo.dispose();
    this.steps.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    (this.steps.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.steps.dispose();
  }
}
