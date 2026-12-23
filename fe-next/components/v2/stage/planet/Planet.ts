/** The globe itself: 162 springy tiles in one mesh, the letters on them, and the star. Radius 1; its owner scales it. */
import * as THREE from 'three';
import { TILES, TILE_COUNT, type Vec } from '@/shared/v2/globe/grid';
import { INK, clamp, ease, type Kit } from '../kit';
import { Trail } from './Trail';

export const FREE = '#d3dcf2';
const FAR = new THREE.Color('#33307a');
const LIFT_OWNED = 0.03;

interface Face {
  owner: string | null;
  ch: string;
  /** What it will be once its turn comes. */
  next: { owner: string | null; ch: string; at: number } | null;
  /** Under a finger: which colour, and how high. */
  held: { color: string; lift: number } | null;
  extra: number;
  h: number;
  v: number;
  color: THREE.Color;
  want: THREE.Color;
  /** The letter grows in from nothing after a flip. */
  letter: number;
  awake: boolean;
  from: number;
}

const v3 = (v: Vec) => new THREE.Vector3(v[0], v[1], v[2]);

export class Planet {
  readonly root = new THREE.Group();
  /** Everything that turns with the globe. */
  readonly ball = new THREE.Group();
  readonly faces: Face[];
  readonly at = TILES.map((t) => v3(t.at));
  private readonly corners = TILES.map((t) => t.corners.map(v3));
  private readonly geo = new THREE.BufferGeometry();
  private readonly pos: Float32Array;
  private readonly col: Float32Array;
  private readonly letters: THREE.InstancedMesh;
  private readonly cells: THREE.InstancedBufferAttribute;
  private readonly sheet: ReturnType<Kit['letterSheet']>;
  private readonly own: { dispose(): void }[] = [];
  readonly star: THREE.Group;
  starAt: number | null = null;
  private starSize = 0;

  constructor(kit: Kit) {
    let from = 0;
    this.faces = TILES.map((t) => {
      const f: Face = { owner: null, ch: '', next: null, held: null, extra: 0, h: 0, v: 0, color: new THREE.Color(FREE), want: new THREE.Color(FREE), letter: 1, awake: true, from };
      from += t.corners.length * 15;
      return f;
    });
    this.pos = new Float32Array(from * 3);
    this.col = new Float32Array(from * 3);
    const normal = new Float32Array(from * 3);
    this.faces.forEach((_, i) => this.shape(i, normal));
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.955, 64, 48), new THREE.MeshBasicMaterial({ color: INK }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 48), new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 n; varying vec3 v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec3 n; varying vec3 v; void main() { float a = pow(clamp(-dot(normalize(n), normalize(v)), 0., 1.), 2.2); gl_FragColor = vec4(vec3(.3, .68, 1.) * a * 1.7, 1.); }',
    }));
    this.root.add(this.ball, halo);
    this.ball.add(core, new THREE.Mesh(this.geo, kit.toon('#ffffff', { vertexColors: true })));

    this.sheet = kit.letterSheet();
    const plane = new THREE.PlaneGeometry(0.215, 0.215);
    this.cells = new THREE.InstancedBufferAttribute(new Float32Array(TILE_COUNT * 2), 2);
    plane.setAttribute('cell', this.cells);
    this.letters = new THREE.InstancedMesh(plane, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { map: { value: this.sheet.map }, ink: { value: new THREE.Color(INK) }, size: { value: new THREE.Vector2(...this.sheet.size) } },
      vertexShader: 'attribute vec2 cell; uniform vec2 size; varying vec2 u; void main() { u = cell + uv * size; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 ink; varying vec2 u; void main() { float a = texture2D(map, u).a; if (a < .03) discard; gl_FragColor = vec4(ink, a);\n#include <colorspace_fragment>\n}',
    }), TILE_COUNT);
    this.letters.frustumCulled = false;
    this.ball.add(this.letters);

    this.star = makeStar(kit);
    this.star.visible = false;
    this.ball.add(this.star, this.trail.root);
    this.own.push(this.trail, this.geo, core.geometry, halo.geometry, plane, this.letters);
  }

  /* ---------- what the tiles show ---------- */

  /** Bring a tile to what the room says, now or when its turn in the wave comes. */
  set(i: number, owner: string | null, ch: string, at: number): void {
    const f = this.faces[i];
    const now = f.next ?? f;
    if (now.owner === owner && now.ch === ch) return;
    f.next = { owner, ch, at };
    f.awake = true;
  }

  hold(i: number, held: Face['held']): void {
    const f = this.faces[i];
    if (f.held?.color === held?.color && f.held?.lift === held?.lift) return;
    if (held && !f.held) f.v += 0.8;
    f.held = held;
    f.awake = true;
  }

  /** Raise land for the count. */
  raise(i: number, extra: number): void {
    const f = this.faces[i];
    if (extra > f.extra) f.v += 1.6;
    f.extra = extra;
    f.awake = true;
  }

  /** Every tile at rest, with this land standing out. For the picture people share. */
  settle(land: readonly number[]): void {
    this.faces.forEach((f, i) => {
      f.held = null;
      f.v = 0;
      f.letter = 1;
      f.extra = land.includes(i) ? 0.07 : 0;
      f.h = f.extra + (f.owner ? LIFT_OWNED : 0);
      f.color.set(f.owner ?? FREE);
      f.awake = true;
    });
  }

  /** While I spell, my tiles are framed and the ones I cannot go to next step back. */
  focus(path: readonly number[]): void {
    this.path = path;
    const last = path[path.length - 1];
    if (last === undefined && !this.near) return;
    this.near = last === undefined ? null : new Set([last, ...TILES[last].near]);
    for (const f of this.faces) f.awake = true;
  }
  private near: Set<number> | null = null;
  private path: readonly number[] = [];
  private readonly trail = new Trail();

  /** Height of the ground here, for people standing on it. */
  ground(i: number): number {
    return 1.035 + this.faces[i].h;
  }

  /* ---------- drawing ---------- */

  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();
  private readonly n = new THREE.Vector3();
  private readonly pts = Array.from({ length: 6 }, () => new THREE.Vector3());

  /** Write one tile: a flat top, a bevel, and a dark side. */
  private shape(i: number, normal?: Float32Array): void {
    const f = this.faces[i];
    const ring = this.corners[i];
    const mid = this.at[i];
    const top = 1.035 + f.h;
    const side = 1 + f.h * 0.9;
    let k = f.from;
    const put = (p: THREE.Vector3, light: number) => {
      p.toArray(this.pos, k * 3);
      this.col[k * 3] = f.color.r * light;
      this.col[k * 3 + 1] = f.color.g * light;
      this.col[k * 3 + 2] = f.color.b * light;
      k++;
    };
    /** `dome`: the top of a tile is one soft pillow, not a fan of flat triangles. */
    const tri = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, light: number, dome = false) => {
      if (normal) {
        this.n.copy(q).sub(p).cross(this.a.copy(r).sub(p)).normalize();
        [p, q, r].forEach((v, c) => {
          if (dome) this.n.copy(v).addScaledVector(mid, -v.dot(mid)).multiplyScalar(2.6).add(mid).normalize();
          this.n.toArray(normal, (k + c) * 3);
        });
      }
      put(p, light);
      put(q, light);
      put(r, light);
    };
    const inset = (corner: THREE.Vector3, s: number, r: number, out: THREE.Vector3) => out.copy(corner).lerp(mid, 1 - s).normalize().multiplyScalar(r);
    const m = this.b.copy(mid).multiplyScalar(top);
    const [A, B, C, D, E, F] = this.pts;
    ring.forEach((c, j) => {
      const d = ring[(j + 1) % ring.length];
      inset(c, 0.8, top, A);
      inset(d, 0.8, top, B);
      inset(c, 0.93, side, C);
      inset(d, 0.93, side, D);
      inset(c, 0.93, 0.94, E);
      inset(d, 0.93, 0.94, F);
      tri(m, A, B, 1, true);
      tri(A, C, D, 0.82);
      tri(A, D, B, 0.82);
      tri(C, E, F, 0.5);
      tri(C, F, D, 0.5);
    });
  }

  private readonly inv = new THREE.Quaternion();
  private readonly toEye = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly y = new THREE.Vector3();
  private readonly x = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();
  private readonly scale = new THREE.Matrix4();

  /** `flipped` hears of every tile whose turn came, for dust and sound. */
  tick(dt: number, t: number, flipped: (i: number) => void): void {
    let moved = false;
    let cells = false;
    this.faces.forEach((f, i) => {
      if (!f.awake) return;
      if (f.next && t >= f.next.at) {
        if (f.next.ch !== f.ch) {
          const c = this.sheet.cell(f.next.ch);
          this.cells.setXY(i, c[0], c[1]);
          cells = true;
          f.letter = 0;
        }
        const first = f.ch === '';
        f.owner = f.next.owner;
        f.ch = f.next.ch;
        f.next = null;
        if (!first) {
          f.v += 2.6;
          flipped(i);
        }
      }
      f.want.set(f.held?.color ?? f.owner ?? FREE);
      if (this.near && !f.held && !this.near.has(i)) f.want.lerp(FAR, 0.55);
      const to = (f.held?.lift ?? (f.owner ? LIFT_OWNED : 0)) + f.extra;
      f.v += (to - f.h) * 420 * dt;
      f.v *= 0.0009 ** dt;
      f.h = clamp(f.h + f.v * dt, -0.03, 0.4);
      f.color.lerp(f.want, ease(18, dt));
      f.letter = Math.min(1, f.letter + dt * 4.5);
      this.shape(i);
      moved = true;
      const off = Math.abs(f.color.r - f.want.r) + Math.abs(f.color.g - f.want.g) + Math.abs(f.color.b - f.want.b);
      if (!f.next && f.letter === 1 && Math.abs(to - f.h) < 0.0006 && Math.abs(f.v) < 0.01 && off < 0.01) {
        f.h = to;
        f.v = 0;
        f.awake = false;
      }
    });
    if (moved) {
      this.geo.attributes.position.needsUpdate = true;
      this.geo.attributes.color.needsUpdate = true;
    }
    if (cells) this.cells.needsUpdate = true;
    this.trail.draw(this.path, (i) => this.ground(i));
    this.turnLetters();
    this.placeStar(dt, t);
  }

  /** Letters stand upright on the screen, whichever way the globe is turned. */
  private turnLetters(): void {
    this.inv.copy(this.ball.quaternion).invert();
    this.toEye.set(0, 0, 1).applyQuaternion(this.inv);
    this.up.set(0, 1, 0).applyQuaternion(this.inv);
    for (let i = 0; i < TILE_COUNT; i++) {
      const at = this.at[i];
      if (at.dot(this.toEye) < 0.05) this.m.makeScale(0, 0, 0);
      else {
        this.y.copy(this.up).addScaledVector(at, -this.up.dot(at)).normalize();
        this.x.crossVectors(this.y, at);
        this.m.makeBasis(this.x, this.y, at);
        const s = this.faces[i].letter;
        if (s < 1) this.m.multiply(this.scale.makeScale(s, s, s));
        const r = this.ground(i) + 0.006;
        this.m.setPosition(at.x * r, at.y * r, at.z * r);
      }
      this.letters.setMatrixAt(i, this.m);
    }
    this.letters.instanceMatrix.needsUpdate = true;
  }

  private placeStar(dt: number, t: number): void {
    this.starSize += ((this.starAt === null ? 0 : 1) - this.starSize) * ease(this.starAt === null ? 14 : 5, dt);
    this.star.visible = this.starSize > 0.02;
    if (this.starAt === null) return;
    const at = this.at[this.starAt];
    // It hovers over the upper edge of its tile, so the letter stays readable.
    this.y.copy(this.up).addScaledVector(at, -this.up.dot(at)).normalize();
    this.x.crossVectors(this.y, at);
    this.star.quaternion.setFromRotationMatrix(this.m.makeBasis(this.x, this.y, at));
    this.star.rotateY(Math.sin(t * 2.4) * 0.5);
    this.star.position.copy(at).multiplyScalar(this.ground(this.starAt) + 0.09 + Math.sin(t * 3) * 0.015).addScaledVector(this.y, 0.1);
    this.star.scale.setScalar(this.starSize * (1 + Math.sin(t * 6) * 0.06));
  }

  dispose(): void {
    for (const o of this.own) o.dispose();
  }
}

function makeStar(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  const geo = kit.geo('star', () => {
    const s = new THREE.Shape();
    for (let k = 0; k < 10; k++) {
      const a = Math.PI / 2 + (k / 10) * Math.PI * 2;
      const r = k % 2 ? 0.045 : 0.098;
      if (k) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 });
    e.translate(0, 0, -0.015);
    return e;
  });
  const body = new THREE.Mesh(geo, kit.toon('#ffd84d', { emissive: '#7a5200' }));
  kit.outline(body, 0.012);
  g.add(body);
  return g;
}
