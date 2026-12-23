/** How the stage is lit: a small room to mirror, one sun with real shadows, and a sky with depth in it. */
import * as THREE from 'three';

/** Outlines grow along these: one direction per point, however many faces meet there, so a corner never tears open. */
export function soften(g: THREE.BufferGeometry): void {
  const p = g.attributes.position;
  const n = g.attributes.normal;
  if (g.attributes.soft || !p || !n) return;
  const spots = new Map<string, THREE.Vector3[]>();
  const key = (i: number) => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(n, i);
    const all = spots.get(key(i));
    if (!all) spots.set(key(i), [v]);
    else if (all.every((o) => o.dot(v) < 0.995)) all.push(v);
  }
  const ways = new Map<string, THREE.Vector3>();
  for (const [k, all] of spots) {
    const way = all.reduce((sum, v) => sum.add(v), new THREE.Vector3());
    if (way.lengthSq() < 1e-6) way.copy(all[0]);
    way.normalize();
    // Sharp corners go out further, so the line is as wide there as along the sides.
    ways.set(k, way.multiplyScalar(1 / Math.max(0.6, Math.min(...all.map((v) => v.dot(way))))));
  }
  const soft = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) ways.get(key(i))!.toArray(soft, i * 3);
  g.setAttribute('soft', new THREE.BufferAttribute(soft, 3));
}

const REACH = 9;

/** The sun walks along with what the camera looks at, so its shadow map stays small and sharp. */
export class Sun {
  readonly light = new THREE.DirectionalLight('#fff0da', 2.45);
  readonly sky = new THREE.HemisphereLight('#fff6ff', '#6a4fd0', 0.5);

  constructor() {
    const { light } = this;
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.radius = 5;
    light.shadow.intensity = 0.72;
    light.shadow.bias = -0.0006;
    light.shadow.normalBias = 0.035;
    this.follow(new THREE.Vector3(), 1);
  }

  /** `wide`: how much of the world is in view, in units. */
  follow(at: THREE.Vector3, wide: number): void {
    const { light } = this;
    const r = THREE.MathUtils.clamp(Math.ceil(wide), 4, REACH);
    light.target.position.copy(at);
    light.position.set(at.x + 4, at.y + 9.5, at.z + 9);
    const c = light.shadow.camera;
    if (c.right === r) return;
    c.left = c.bottom = -r;
    c.right = c.top = r;
    c.near = 1;
    c.far = 34;
    c.updateProjectionMatrix();
  }
}

/** The whole background: a glow behind the action that falls off to deep corners. */
export class Sky {
  readonly color = new THREE.Color('#2b2359');
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;

  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { base: { value: this.color } },
      vertexShader: 'varying vec2 at; void main() { at = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `uniform vec3 base; varying vec2 at;
        void main() {
          float glow = 1. - smoothstep(0., 1.25, length(at * vec2(.8, .72) - vec2(0., .12)));
          vec3 c = mix(base * .5, base * 1.55 + vec3(.022, .014, .05), glow);
          // Grain, so the falloff has no stripes on 8-bit screens.
          c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 340.;
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }
}

/** Light that comes through marshmallow and icing: a soft bright edge, and a warmer, deeper tone underneath. */
export function sugar(s: { fragmentShader: string }): void {
  s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 upEye = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
    float up = dot(normal, upEye);
    float edge = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.);
    outgoingLight += diffuseColor.rgb * edge * smoothstep(-.4, .8, up) * .45;
    outgoingLight *= mix(vec3(.70, .60, .88), vec3(1.), smoothstep(-1., .15, up));
    #include <opaque_fragment>`);
}

/** How strongly things mirror the room. */
const MIRROR = 0.44;
export function mirror(scene: THREE.Scene, { room }: { room: THREE.Texture | null }): void {
  scene.environment = room;
  scene.environmentIntensity = MIRROR;
}

/** The room that shiny things mirror: a big soft lamp above, and party colours from the sides. */
export function surroundings(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const room = new THREE.Scene();
  const panel = (color: string, power: number, w: number, h: number, at: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  room.background = new THREE.Color('#8f86c8');
  panel('#ffffff', 7, 7, 4, [0, 8, 4]);
  panel('#ffd9f0', 4, 3, 6, [-8, 3, 3]);
  panel('#c9f4ff', 4, 3, 6, [8, 3, 3]);
  panel('#fff4e6', 6, 7, 3, [0, 3, 9]);
  panel('#5a3fc0', 1, 20, 20, [0, -8, 0]);
  const maker = new THREE.PMREMGenerator(renderer);
  const made = maker.fromScene(room, 0.03);
  maker.dispose();
  room.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    (o.material as THREE.Material).dispose();
  });
  return made;
}

export function stars(): THREE.Points {
  const p: number[] = [];
  for (let i = 0; i < 160; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(90);
    p.push(v.x, v.y, v.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: '#a7a1e0', size: 2.4, sizeAttenuation: false }));
}
