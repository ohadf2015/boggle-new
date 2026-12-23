/** What other players do to you: soot from the bomb, and the pranks of the last laugh. */
import * as THREE from 'three';
import type { Prank } from '@/shared/v2/prank';
import { INK, type Kit } from './kit';

export type Mess = Prank | 'soot';
/** Where the head ends, and the front of the face. */
const TOP = 1.5;
const FRONT = 0.5;

export function mess(kit: Kit, kind: Mess): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, line = 0.04) => {
    const m = new THREE.Mesh(geo, kit.toon(color));
    m.position.set(x, y, z);
    if (line) kit.outline(m, line);
    g.add(m);
    return m;
  };
  const ball = (r: number) => kit.geo(`ball${r}`, () => new THREE.SphereGeometry(r, 24, 18));
  const ring = (r: number, thick: number, arc = Math.PI * 2) => kit.geo(`ring${r},${thick},${arc}`, () => new THREE.TorusGeometry(r, thick, 12, 32, arc));

  if (kind === 'soot') {
    for (const [x, y, r] of [[-0.4, 1.36, 0.17], [0.44, 1.25, 0.13], [-0.45, 0.74, 0.12], [0.36, 0.66, 0.19], [0.02, 1.42, 0.12], [-0.12, 0.55, 0.15]]) add(ball(r), '#4d4864', x, y, FRONT - 0.02, 0).scale.z = 0.22;
    const smoke = [0, 1, 2].map((i) => add(ball(0.2), '#8a86a3', (i - 1) * 0.3, TOP, 0, 0.03));
    g.userData.tick = (t: number) => smoke.forEach((m, i) => {
      const k = (t * 0.7 + i / 3) % 1;
      m.position.set((i - 1) * 0.24 + Math.sin(t * 3 + i) * 0.08, TOP + 0.1 + k * 0.95, 0);
      m.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI)));
    });
  }
  if (kind === 'pie') {
    // Cream all round the face, so the eyes still look out of it.
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      add(ball(0.19), '#fff3da', Math.cos(a) * 0.47, 1.02 + Math.sin(a) * 0.4, FRONT, 0.035).scale.z = 0.6;
    }
    for (const [x, y] of [[-0.2, 0.42], [0.26, 0.3], [0.4, 1.5], [-0.34, 1.52]]) add(ball(0.14), '#fff3da', x, y, FRONT - 0.04, 0.035).scale.z = 0.7;
    add(ball(0.13), '#ff3d5a', 0, 0.98, FRONT + 0.12, 0.035);
  }
  if (kind === 'tash') {
    for (const s of [-1, 1]) {
      const rim = add(ring(0.2, 0.035), INK, s * 0.25, 1.13, FRONT + 0.05, 0);
      rim.scale.y = 0.95;
      const half = add(kit.geo('tash', () => new THREE.CapsuleGeometry(0.085, 0.24, 8, 18)), '#7a4326', s * 0.17, 0.8, FRONT + 0.08);
      half.rotation.z = s * 1.2;
      add(ring(0.1, 0.05, Math.PI), '#7a4326', s * 0.41, 0.85, FRONT + 0.06, 0.03).rotation.z = Math.PI + s * 0.35;
    }
    add(kit.box(0.14, 0.05, 0.05, 0.02), INK, 0, 1.15, FRONT + 0.05, 0);
    add(ball(0.12), '#ff9d8a', 0, 0.96, FRONT + 0.1);
  }
  if (kind === 'slime') {
    add(kit.box(1.3, 0.34, 1.1, 0.16, 5), '#8be04a', 0, 1.42, 0);
    for (const [x, len] of [[-0.52, 0.42], [-0.3, 0.12], [0.08, 0.06], [0.34, 0.2], [0.55, 0.55]]) add(kit.geo(`drip${len}`, () => new THREE.CapsuleGeometry(0.1, len, 8, 18)), '#8be04a', x, 1.32 - len / 2, FRONT + 0.03);
  }
  if (kind === 'duck') {
    const duck = new THREE.Group();
    const put = (r: number, color: string, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
      const m = add(ball(r), color, x, y, z);
      m.scale.set(sx, sy, sz);
      duck.add(m);
    };
    put(0.4, '#ffd84d', 0, 0.26, 0, 1, 0.78, 1.1);
    put(0.27, '#ffd84d', 0, 0.68, 0.14);
    put(0.13, '#ff8a3d', 0, 0.62, 0.42, 1.25, 0.5, 1);
    for (const s of [-1, 1]) {
      put(0.17, '#ffc21f', s * 0.36, 0.3, -0.04, 0.5, 0.8, 1.2);
      put(0.045, INK, s * 0.12, 0.76, 0.36);
    }
    duck.position.y = TOP - 0.05;
    g.add(duck);
    g.userData.tick = (t: number) => { duck.rotation.z = Math.sin(t * 5) * 0.09; };
  }
  return g;
}
