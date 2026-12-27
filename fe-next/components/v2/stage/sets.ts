/**
 * The places the games happen in. Each has something far away, something close by, and something that
 * always moves, so no game floats in an empty sky. Nothing here has an ink line: that is for what you play with.
 */
import * as THREE from 'three';
import { PARTY, backOut, clamp, ease, rand, type Kit } from './kit';
import { beach } from './beach';
import { Props, type Spot } from './props';

export type Place = 'party' | 'arcade' | 'castle' | 'lava' | 'garden' | 'beach' | 'space';
type Moves = (t: number) => void;

export interface Built { root: THREE.Group; moves: Moves[]; up: number }

export class Sets {
  readonly root = new THREE.Group();
  private readonly all = new Map<Place, Built>();
  private readonly solid: THREE.Material;
  private readonly lit = new THREE.MeshBasicMaterial({ vertexColors: true });
  readonly glow = glowMap();
  private place: Place | null = null;

  /** `heart`: the middle of the World Clash globe, which the space set is built round. */
  constructor(kit: Kit, private readonly heart: THREE.Vector3, private readonly quiet: boolean) {
    this.solid = kit.toon('#ffffff', { vertexColors: true });
  }

  /** A place is built the first time somebody goes there. */
  go(place: Place): void {
    if (place === this.place) return;
    this.place = place;
    if (this.all.has(place)) return;
    const b: Built = { root: new THREE.Group(), moves: [], up: 0 };
    this[place](b);
    this.root.add(b.root);
    this.all.set(place, b);
  }

  tick(dt: number, t: number): void {
    for (const [place, b] of this.all) {
      b.up = clamp(b.up + (place === this.place ? dt * 1.6 : -dt * 3), 0, 1);
      b.root.visible = b.up > 0;
      if (!b.up) continue;
      const s = backOut(b.up);
      b.root.scale.set(1, Math.max(0.01, s), 1);
      b.root.position.y = place === 'space' ? this.heart.y * (1 - s) : 0;
      if (!this.quiet || t < 1) for (const m of b.moves) m(t);
    }
  }

  solidOf(b: Built, p: Props): THREE.Mesh {
    const m = p.mesh(this.solid);
    m.receiveShadow = true;
    b.root.add(m);
    return m;
  }
  litOf(b: Built, p: Props): THREE.Mesh {
    const m = p.mesh(this.lit);
    b.root.add(m);
    return m;
  }

  /** A soft light in the air. Costs one quad, unlike a bloom pass over the whole screen. */
  halo(b: Built, color: string, at: Spot, size: number, power = 0.6): THREE.Sprite {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color, opacity: power, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.position.set(...at);
    s.scale.setScalar(size);
    b.root.add(s);
    return s;
  }

  /** Specks that rise, fall or drift for ever; the graphics chip moves them. */
  specks(b: Built, n: number, colors: readonly string[], box: { at: Spot; size: Spot }, speed: number, px: number): void {
    const p = new Float32Array(n * 3);
    const c = new Float32Array(n * 3);
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) p[i * 3 + k] = Math.random();
      col.set(colors[i % colors.length]).toArray(c, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const time = { value: 0 };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { time, at: { value: new THREE.Vector3(...box.at) }, size: { value: new THREE.Vector3(...box.size) }, speed: { value: speed }, px: { value: px }, map: { value: this.glow } },
      vertexShader: `attribute vec3 color; uniform float time, speed, px; uniform vec3 at, size; varying vec3 c; varying float a;
        void main() { vec3 q = position; q.y = fract(q.y + time * speed * (.5 + q.x)); q.x += sin(time * .7 + position.z * 40.) * .02;
        a = sin(q.y * 3.1416); c = color; vec4 v = modelViewMatrix * vec4(at + (q - .5) * size, 1.); gl_Position = projectionMatrix * v; gl_PointSize = px * (.5 + position.z) * 60. / -v.z; }`,
      fragmentShader: 'uniform sampler2D map; varying vec3 c; varying float a; void main() { gl_FragColor = vec4(c, texture2D(map, gl_PointCoord).a * a); }',
    }));
    m.frustumCulled = false;
    b.root.add(m);
    b.moves.push((t) => { time.value = t; });
  }

  /** Puffy clouds that drift past. */
  clouds(b: Built, list: readonly [...Spot, number][], color: string): void {
    list.forEach(([x, y, z, s], i) => {
      const p = new Props();
      [[0, 0, 0, 1], [1, -0.15, 0.1, 0.75], [-1.05, -0.2, 0, 0.7], [0.45, 0.45, -0.1, 0.7], [-0.5, 0.35, 0, 0.65], [1.75, -0.35, 0, 0.45], [-1.8, -0.38, 0, 0.42]].forEach(([a, c, d, r]) => p.ball(r, color, [a, c, d], [1, 0.82, 0.8]));
      const m = this.solidOf(b, p);
      m.scale.setScalar(s);
      m.position.set(x, y, z);
      b.moves.push((t) => { m.position.x = x + Math.sin(t * 0.12 + i * 2) * 1.6; m.position.y = y + Math.sin(t * 0.5 + i) * 0.15; });
    });
  }

  /* ---------- the places ---------- */

  /** A sky full of sweets round the birthday cake. */
  private party(b: Built): void {
    this.halo(b, '#ff8fd0', [0, 5, -20], 34, 0.4);
    this.clouds(b, [[-9, -6.5, -4, 2.6], [8, -7.5, -6, 3], [0, -9, 4, 3.2], [-6, -8.5, 7, 2.2], [8, -8, 6, 2.2], [-12, 1, -14, 2], [13, 3, -15, 2.4]], '#b9a4ff');
    const spots: Spot[] = [[-7.4, 2.4, -5], [-8.6, 0.6, 1], [7.6, 2.8, -4.6], [8.8, 0.2, 1.4], [-6.2, 6.2, -9], [6.6, 6.8, -9], [-10, 5, -7], [10.4, 5.4, -7], [-6.8, -3.4, 4.6], [7, -3.6, 4.8]];
    spots.forEach((at, i) => {
      const p = new Props();
      const color = PARTY[i % PARTY.length];
      if (i % 5 === 3 || i % 5 === 1) {
        // A doughnut with icing and sprinkles.
        p.add(new THREE.TorusGeometry(0.8, 0.42, 18, 36), '#ffc27a', [0, 0, 0]).add(new THREE.TorusGeometry(0.8, 0.43, 18, 36), color, [0, 0, 0.09], undefined, [1, 1, 0.86]);
        for (let k = 0; k < 16; k++) p.add(new THREE.CapsuleGeometry(0.045, 0.14, 3, 8), PARTY[k % 6], [Math.cos(k * 2.4) * (0.6 + (k % 3) * 0.2), Math.sin(k * 2.4) * (0.6 + (k % 3) * 0.2), 0.44], [0, 0, k * 1.7]);
      } else {
        p.ball(0.95, color, [0, 0, 0], [1, 1.16, 1]).add(new THREE.ConeGeometry(0.16, 0.2, 14), color, [0, -1.15, 0]);
        p.tube(0.02, 0.02, 1.8, '#fff6e0', [0, -2.1, 0]);
      }
      const m = this.solidOf(b, p);
      m.position.set(...at);
      b.moves.push((t) => { m.position.y = at[1] + Math.sin(t * 0.7 + i * 1.3) * 0.35; m.rotation.set(0, Math.sin(t * 0.4 + i) * 0.4, Math.sin(t * 0.6 + i * 2) * 0.12); });
    });
    this.specks(b, 60, PARTY, { at: [0, 2, -2], size: [22, 16, 14] }, 0.03, 9);
  }

  /** Rows of cabinets, neon, and lamps sweeping through the haze. */
  private arcade(b: Built): void {
    const p = new Props();
    const l = new Props();
    const w = 2.1;
    for (let i = -7; i <= 7; i++) {
      const x = i * (w + 0.25);
      const y = i % 2 ? 0 : 0.5;
      const z = -6.4 - Math.abs(i) * 0.12;
      const color = ['#4d379f', '#86387f', '#2a5a94', '#3f2f88'][(i + 8) % 4];
      p.box(w, 6.4, 1.6, color, [x, 3 + y, z]).box(w + 0.1, 0.9, 1.9, '#2c2560', [x, 6.4 + y, z + 0.1]).box(w - 0.2, 0.4, 1.2, '#2c2560', [x, 2.7 + y, z + 0.9], [0.3, 0, 0]);
      const neon = PARTY[(i + 9) % PARTY.length];
      l.box(w - 0.5, 1.7, 0.1, neon, [x, 4.5 + y, z + 0.82], [-0.12, 0, 0], 0.5).box(w - 0.4, 0.5, 0.1, neon, [x, 6.4 + y, z + 1.08], undefined, 0.8);
      for (let k = 0; k < 3; k++) l.ball(0.11, PARTY[(i + k + 9) % 6], [x - 0.5 + k * 0.5, 2.95 + y, z + 1.45], undefined, 1.2);
      for (let k = 0; k < 4; k++) l.box(0.22, 0.22, 0.06, '#12121f', [x - 0.5 + ((k * 5 + i + 9) % 5) * 0.25, 4 + ((k * 3 + i + 9) % 5) * 0.25 + y, z + 0.92]);
    }
    p.box(40, 9, 0.6, '#2a1f66', [0, 9, -10]);
    this.solidOf(b, p);
    this.litOf(b, l);
    // Neon signs on the wall above.
    const signs = new Props();
    signs.add(new THREE.TorusGeometry(1.1, 0.1, 12, 48), '#3fe3f2', [-3.1, 10.2, -9.4], undefined, 1, 1.4).add(new THREE.TorusGeometry(0.7, 0.09, 12, 48), '#ff5cab', [-3.1, 10.2, -9.4], undefined, 1, 1.4);
    signs.add(new THREE.TorusGeometry(1.15, 0.1, 12, 3), '#bfff00', [3.2, 10, -9.4], [0, 0, 0.5], 1, 1.3);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) signs.box(1.3, 0.14, 0.14, '#ffd84d', [s * (6.4 + k * 1.1), 10.4 - Math.abs(k - 1) * 0.1, -9.4], [0, 0, s * 0.8], 1.3);
    const neon = this.litOf(b, signs);
    b.moves.push((t) => { neon.visible = Math.sin(t * 1.7) > -0.96 || Math.sin(t * 40) > 0; });
    this.halo(b, '#ff5cab', [-3, 10, -9], 9, 0.45);
    this.halo(b, '#3fe3f2', [4, 9.6, -9], 9, 0.35);
    const beam = new THREE.ConeGeometry(1.7, 15, 28, 1, true);
    beam.translate(0, -7.5, 0);
    ['#ff5cab', '#3fe3f2', '#ffd84d', '#a78bff'].forEach((color, i) => {
      const m = new THREE.Mesh(beam, this.beam(color));
      m.position.set((i - 1.5) * 3.6, 13.6, -4.4);
      b.root.add(m);
      b.moves.push((t) => { m.rotation.z = Math.sin(t * 0.7 + i * 1.9) * 0.5; });
    });
    this.specks(b, 50, ['#ffd84d', '#ff5cab', '#3fe3f2'], { at: [0, 6, -4], size: [18, 14, 6] }, 0.025, 6);
  }

  private beam(color: string): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { color: { value: new THREE.Color(color) } },
      vertexShader: 'varying float d; varying vec3 n; varying vec3 v; void main() { d = -position.y / 15.; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 color; varying float d; varying vec3 n; varying vec3 v; void main() { float a = pow(abs(dot(normalize(n), normalize(v))), 1.5) * pow(1. - d, 1.4) * .34; gl_FragColor = vec4(color, a); }',
    });
  }

  private towers(b: Built, look: { wall: string; far: string; roof: string; window: string; hill: string }): void {
    const p = new Props();
    const l = new Props();
    const tower = (x: number, z: number, h: number, r: number, wall: string) => {
      p.tube(r, r * 1.12, h, wall, [x, h / 2 - 1, z]).tube(r * 1.25, r * 1.1, 0.55, wall, [x, h - 0.9, z]);
      p.add(new THREE.ConeGeometry(r * 1.45, r * 2.3, 28), look.roof, [x, h - 0.6 + r * 1.15, z]).ball(0.16, '#ffd84d', [x, h - 0.5 + r * 2.3, z]);
      for (let k = 0; k < 2; k++) l.box(0.34, 0.62, 0.1, look.window, [x - r * 0.2, h * 0.62 - k * 1.9, z + r * 1.03], undefined, 1.2);
    };
    tower(-3.4, -12, 9.6, 1.05, look.wall);
    tower(3.6, -12.4, 10.6, 1.1, look.wall);
    tower(-8.2, -10.4, 7.2, 1.4, look.wall);
    tower(8.6, -10.6, 8, 1.4, look.wall);
    tower(0.5, -18, 14.6, 1.15, look.far);
    tower(-6.4, -18, 12, 1.1, look.far);
    tower(6.8, -18, 13, 1.1, look.far);
    for (const [x, z, w, h] of [[0, -12.6, 6, 6.6], [-6, -11.4, 4, 4.8], [6.2, -11.6, 4, 5.2], [-13, -11.5, 9, 4], [13, -11.5, 9, 4]]) {
      p.box(w, h, 1.2, look.wall, [x, h / 2 - 1, z]);
      for (let k = 0; k <= w / 1.1; k++) p.box(0.6, 0.7, 1.3, look.wall, [x - w / 2 + 0.3 + k * 1.1, h - 0.75, z]);
    }
    for (const [x, y, z, r] of [[-14, -6, -18, 11], [13, -7, -19, 13], [0, -9, -21, 13]]) p.ball(r, look.hill, [x, y, z], [1.3, 0.9, 0.5]);
    this.solidOf(b, p);
    this.litOf(b, l);
    // Flags on the two towers beside the players.
    for (const [x, y] of [[-3.4, 11.5], [3.6, 12.6]]) {
      const flag = this.solidOf(b, new Props().add(new THREE.ConeGeometry(0.34, 1.1, 3), '#ff5cab', [0.55, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.15]));
      flag.position.set(x, y + 0.4, -12);
      b.moves.push((t) => { flag.rotation.y = Math.sin(t * 3 + x) * 0.45; });
    }
  }

  private castle(b: Built): void {
    this.towers(b, { wall: '#4f8f9c', far: '#2f6f80', roof: '#ff8f6b', window: '#ffe08a', hill: '#1f5a62' });
    this.litOf(b, new Props().ball(2, '#fff1c4', [-1.6, 15.4, -24]));
    this.halo(b, '#ffe9a8', [-1.6, 15.4, -23], 17, 0.55);
    this.clouds(b, [[-6, 8.6, -10, 1.1], [6.5, 7.4, -10.5, 1.3], [-12, 6, -12, 1.6], [13, 9, -14, 1.8]], '#9fd8d8');
    this.specks(b, 40, ['#ffe9a8', '#bfff00'], { at: [0, 5, -2], size: [16, 12, 8] }, 0.03, 7);
  }

  private lava(b: Built): void {
    this.towers(b, { wall: '#6b3a62', far: '#4d2850', roof: '#b32a4e', window: '#ffb03a', hill: '#4a1c3c' });
    const rock = new Props();
    for (let i = 0; i < 16; i++) rock.add(new THREE.ConeGeometry(0.7 + (i % 3) * 0.35, 2.2 + (i % 4), 7), i % 2 ? '#3d1a38' : '#54234a', [(i - 7.5) * 1.75, 0.1, -5.3 - (i % 3) * 0.5], [0, i, (i % 5 - 2) * 0.07]);
    this.solidOf(b, rock);
    const fall = new Props();
    for (const [x, h, z] of [[-1.6, 6, -11.9], [1.9, 6.2, -11.9], [-10, 4, -10.6], [10.5, 4, -10.6]]) fall.box(0.7, h, 0.2, '#ff7a2a', [x, h / 2 - 1, z], undefined, 1.3).box(0.28, h, 0.24, '#ffd84d', [x + 0.05, h / 2 - 1, z], undefined, 1.2);
    this.litOf(b, fall);
    const hot = this.halo(b, '#ff4a2a', [0, 0.6, -6], 24, 0.7);
    b.moves.push((t) => { hot.material.opacity = 0.6 + Math.sin(t * 2.2) * 0.12 + Math.sin(t * 5.3) * 0.05; });
    this.halo(b, '#ff8f3f', [1.4, 14, -20], 22, 0.45);
    this.specks(b, 90, ['#ff8f3f', '#ffd84d', '#ff3d6e'], { at: [0, 5.5, -2], size: [14, 14, 8] }, 0.13, 7);
  }

  /** A sunny day on the hills: a windmill, round trees, balloons and butterflies. */
  private garden(b: Built): void {
    this.litOf(b, new Props().ball(2.1, '#fff3b0', [4.4, 7.4, -30]));
    this.halo(b, '#fff0a0', [4.4, 7.4, -29], 16, 0.6);
    this.clouds(b, [[-5.5, 7.6, -22, 1.5], [1.4, 6.2, -24, 1], [-13, 6.6, -20, 1.8], [13, 8.6, -22, 2.1], [6.5, 11, -24, 1.6], [-3, 12.5, -24, 1.8]], '#ffffff');
    const p = new Props();
    for (const [x, y, z, r, color] of [[-10, -8.4, -17, 13, '#3f9f54'], [11, -9.2, -18, 14, '#48aa58'], [0, -10.6, -14, 13, '#5dbb5a'], [0, -14.2, -2, 15, '#4fb050'], [-15, -7, -11, 10, '#4fb050'], [15.5, -7.2, -11, 10, '#57b653']] as const) p.ball(r, color, [x, y, z], [1.35, 0.95, 0.6]);
    const tree = (x: number, y: number, z: number, s: number, color: string) => p.tube(0.16 * s, 0.22 * s, 1.5 * s, '#8a5a3c', [x, y + 0.7 * s, z]).ball(0.95 * s, color, [x, y + 1.9 * s, z], [1, 1.08, 1]).ball(0.6 * s, color, [x + 0.55 * s, y + 1.45 * s, z + 0.2 * s]).ball(0.55 * s, color, [x - 0.55 * s, y + 1.5 * s, z + 0.1 * s]);
    [[-6.4, 0.2, -6.6, 1.5, '#2f8f4e'], [-4.6, 0.6, -9, 1.2, '#7ccf4f'], [6.8, 0.2, -6.4, 1.4, '#ff8fb6'], [5, 0.7, -9.4, 1.2, '#2f8f4e'], [-10, 0.6, -8.4, 1.8, '#ff8fb6'], [10.4, 0.6, -8.6, 1.8, '#7ccf4f']].forEach(([x, y, z, s, c]) => tree(x as number, y as number, z as number, s as number, c as string));
    for (let i = -9; i <= 9; i++) p.box(0.34, 1.5, 0.16, '#fff6e0', [i * 0.92, 0.55, -4.3]);
    for (const y of [0.35, 0.9]) p.box(17.5, 0.16, 0.1, '#fff6e0', [0, y, -4.42]);
    for (let i = 0; i < 22; i++) {
      const x = ((i * 47) % 19) - 9;
      const z = -3.4 + ((i * 29) % 5) * 0.22;
      const color = PARTY[i % PARTY.length];
      p.tube(0.03, 0.03, 0.6, '#2f8f4e', [x, 0.15, z]);
      for (let k = 0; k < 5; k++) p.ball(0.1, color, [x + Math.cos(k * 1.257) * 0.13, 0.5 + Math.sin(k * 1.257) * 0.13, z]);
      p.ball(0.08, '#fff6a8', [x, 0.5, z + 0.06]);
    }
    p.tube(0.55, 0.85, 2.9, '#fff6e0', [-1.7, 2.7, -12]).add(new THREE.ConeGeometry(0.78, 0.9, 28), '#ff7a45', [-1.7, 4.6, -12]).box(0.42, 0.7, 0.2, '#8a5a3c', [-1.7, 1.9, -11.2]);
    this.solidOf(b, p);
    const arms = new Props().ball(0.18, '#ffd84d', [0, 0, 0.1]);
    for (let k = 0; k < 4; k++) arms.add(new THREE.BoxGeometry(0.42, 1.35, 0.06), k % 2 ? '#ff8fb6' : '#ffffff', [Math.cos(k * 1.571) * 0.85, Math.sin(k * 1.571) * 0.85, 0], [0, 0, k * 1.571 - 1.571]);
    const mill = this.solidOf(b, arms);
    mill.position.set(-1.7, 3.95, -11.2);
    b.moves.push((t) => { mill.rotation.z = -t * 0.8; });
    [[-7.4, 7, -17, '#ff5cab', '#ffd84d'], [2.3, 6.4, -18, '#7b4dff', '#3fe3f2'], [9, 7.6, -16, '#ff8f3f', '#fff6e0']].forEach(([x, y, z, one, two], i) => {
      const g = new Props().ball(1.1, one as string, [0, 0, 0], [1, 1.12, 1]).add(new THREE.ConeGeometry(0.75, 0.9, 24), one as string, [0, -1.25, 0], [Math.PI, 0, 0]).box(0.5, 0.4, 0.5, '#8a5a3c', [0, -2.1, 0]);
      for (let k = 0; k < 3; k++) g.add(new THREE.TorusGeometry(1.11, 0.12, 10, 40), two as string, [0, 0, 0], [0, (k * Math.PI) / 3, 0], [1, 1.12, 1]);
      const m = this.solidOf(b, g);
      b.moves.push((t) => { m.position.set((x as number) + Math.sin(t * 0.15 + i * 2) * 1.2, (y as number) + Math.sin(t * 0.4 + i) * 0.4, z as number); });
    });
    ['#ffd84d', '#ff8fd0', '#ffffff'].forEach((color, i) => {
      const fly = new THREE.Group();
      fly.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 3, 8), new THREE.MeshBasicMaterial({ color: '#4a3a5c' })));
      const wings = [-1, 1].map((s) => {
        const w = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14).scale(0.8, 1.15, 1).translate(s * 0.14, 0.03, 0), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
        fly.add(w);
        return w;
      });
      b.root.add(fly);
      b.moves.push((t) => {
        const k = t * 0.5 + i * 2.1;
        fly.position.set(Math.sin(k) * 3.4, 5.6 + Math.sin(k * 2.7) * 0.7, -1.8 + Math.cos(k * 1.3) * 0.8);
        fly.rotation.z = Math.cos(k) * 0.4;
        wings.forEach((w, n) => { w.rotation.y = (n ? -1 : 1) * (0.5 + Math.sin(t * 17 + i) * 0.6); });
      });
    });
    this.specks(b, 26, ['#ffffff', '#fff6a8'], { at: [0, 5, -3], size: [16, 10, 6] }, 0.02, 6);
  }

  private beach = (b: Built): void => beach(this, b);

  /** Planets, rocks and a comet now and then, round the globe. */
  private space(b: Built): void {
    const { x, y, z } = this.heart;
    const at = (a: number, c: number, d: number): Spot => [x + a, y + c, z + d];
    this.halo(b, '#5b4dff', at(-5, 7, -18), 26, 0.55);
    this.halo(b, '#ff5cab', at(7, -8, -18), 24, 0.35);
    this.halo(b, '#3fe3f2', at(6, 9, -20), 18, 0.3);
    const planets: [Spot, number, string, string, boolean][] = [[at(-2.9, 5.6, -5), 0.85, '#ff8f6b', '#ffd84d', true], [at(3, 6.3, -7), 0.6, '#a78bff', '#ff5cab', false], [at(3.4, -5.4, -5), 0.75, '#35c9b5', '#bfff00', false], [at(-9, -3, -8), 1.6, '#ff5cab', '#ffd84d', true], [at(10, 3, -9), 1.9, '#7b4dff', '#3fe3f2', true]];
    planets.forEach(([spot, r, color, band, ring], i) => {
      const p = new Props().ball(r, color, [0, 0, 0]);
      for (let k = 0; k < 3; k++) p.add(new THREE.TorusGeometry(r * Math.cos(k * 0.5 - 0.5), r * 0.07, 10, 40), band, [0, r * Math.sin(k * 0.5 - 0.5), 0], [Math.PI / 2, 0, 0]);
      if (ring) p.add(new THREE.TorusGeometry(r * 1.65, r * 0.15, 12, 56), band, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.3]);
      const m = this.solidOf(b, p);
      m.position.set(...spot);
      m.rotation.set(0.35, 0, 0.35);
      b.moves.push((t) => { m.position.y = spot[1] + Math.sin(t * 0.5 + i * 2) * 0.3; m.rotation.y = t * 0.2; });
    });
    const rocks = new Props();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      rocks.add(new THREE.IcosahedronGeometry(rand(0.09, 0.26), 1), ['#8d86c9', '#6f69ad', '#a9a2e0'][i % 3], [Math.cos(a) * rand(4.4, 6), Math.sin(a) * rand(4.4, 6), rand(-0.4, 0.4)], [i, i * 2, 0]);
    }
    const belt = this.solidOf(b, rocks);
    // Behind the globe and facing us: a rock must never cross the letters.
    belt.position.set(x, y, z - 4);
    b.moves.push((t) => { belt.rotation.z = t * 0.04; });
    const comet = this.halo(b, '#ffffff', at(0, 0, -8), 1, 0.9);
    b.moves.push((t) => {
      const k = (t % 9) / 1.3;
      comet.visible = k < 1;
      comet.position.set(x + 9 - k * 18, y + 8.5 - k * 4, z - 8);
      comet.scale.set(3.4, 0.35, 1);
      comet.material.rotation = 0.22;
    });
    this.specks(b, 70, ['#ffffff', '#9fd0ff', '#ffc2e4'], { at: at(0, 0, -4), size: [18, 20, 8] }, 0.008, 7);
  }

  dispose(): void {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!(o instanceof THREE.Sprite)) m.geometry?.dispose();
      if (m.material) (m.material as THREE.Material).dispose();
    });
    this.solid.dispose();
    this.lit.dispose();
    this.glow.dispose();
  }
}

function glowMap(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const x = cv.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 1], [0.25, 0.62], [0.55, 0.2], [1, 0]].forEach(([at, a]) => g.addColorStop(at, `rgba(255,255,255,${a})`));
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}
