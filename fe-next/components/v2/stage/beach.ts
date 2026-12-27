/** Where treasure is buried: a beach at night, with a moon on the water, palms, torches and an old wreck. */
import * as THREE from 'three';
import { Props } from './props';
import type { Built, Sets } from './sets';

export function beach(on: Sets, b: Built): void {
  // The moon, and its way over the water.
  on.litOf(b, new Props().ball(1.9, '#fff3cf', [-3.4, 6.9, -28]).ball(0.4, '#efdcae', [-4.1, 7.4, -26.3]).ball(0.26, '#efdcae', [-2.9, 6.2, -26.2]));
  on.halo(b, '#cfe0ff', [-3.4, 6.9, -27.5], 15, 0.6);
  const water = new Props().box(60, 0.4, 22, '#1d6aa3', [0, -0.55, -17]);
  for (let i = 0; i < 9; i++) water.box(10 - (i % 3) * 2, 0.14, 0.22, i % 2 ? '#2f86bd' : '#2a7ab0', [((i * 37) % 20) - 10, -0.3, -7.6 - i * 1.5]);
  on.solidOf(b, water);
  const shine = new Props();
  for (let i = 0; i < 12; i++) shine.box(2.6 - i * 0.12, 0.05, 0.13, '#dfeaff', [-3.4 + Math.sin(i * 2.1) * 0.7, -0.24, -8 - i * 1.15]);
  const path = on.litOf(b, shine);
  b.moves.push((t) => { path.scale.x = 1 + Math.sin(t * 1.4) * 0.06; path.position.x = Math.sin(t * 0.8) * 0.12; });
  const foam = on.litOf(b, new Props().box(44, 0.1, 0.5, '#bfe6ff', [0, -0.2, -5.7]).box(40, 0.1, 0.22, '#8fc9ee', [0, -0.21, -6.5]));
  b.moves.push((t) => { foam.position.z = Math.sin(t * 0.9) * 0.45; });

  const p = new Props();
  // Islands far away, one of them with a fire in it.
  for (const [x, y, z, r, color] of [[8.5, -5.6, -24, 8, '#24407a'], [-13, -7, -25, 10, '#223a70'], [2, -7.6, -27, 9, '#2a4685']] as const) p.ball(r, color, [x, y, z], [1.4, 0.95, 0.4]);
  p.add(new THREE.ConeGeometry(3.4, 5.6, 26), '#2c3f78', [8.6, 2.6, -24.5]);
  // Dunes at the sides.
  for (const [x, y, z, r, color] of [[-9.5, -3.6, -4.6, 5, '#a98059'], [10, -3.8, -4.4, 5.2, '#b98f66']] as const) p.ball(r, color, [x, y, z], [1.3, 0.85, 0.7]);
  const palm = (x: number, z: number, h: number, lean: number, green: string) => {
    let at = x;
    for (let k = 0; k < 7; k++) {
      at += lean * (k / 7);
      p.tube(0.2 - k * 0.012, 0.25 - k * 0.012, h / 6.4, k % 2 ? '#8a5a3c' : '#7a4d33', [at, (k + 0.5) * (h / 7), z], [0, 0, -lean * 0.8]);
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      p.add(new THREE.SphereGeometry(1, 14, 8), k % 2 ? green : '#1f7a56', [at + Math.cos(a) * 1.05, h - 0.12 - Math.abs(Math.sin(a * 2)) * 0.1, z + Math.sin(a) * 0.8], [0, -a, -0.38], [1.25, 0.12, 0.34]);
    }
    for (let k = 0; k < 3; k++) p.ball(0.2, '#6b4128', [at + Math.cos(k * 2.1) * 0.25, h - 0.3, z + 0.2 + Math.sin(k * 2.1) * 0.2]);
  };
  palm(-5, -4.4, 6.6, -0.32, '#2c9a68');
  palm(5.2, -4.8, 7.2, 0.34, '#2c9a68');
  palm(-8.2, -5.8, 8, 0.3, '#268a5c');
  palm(8.8, -6, 7.8, -0.28, '#268a5c');
  // The wreck: a bow out of the water, a broken mast and what is left of its sail.
  p.add(new THREE.SphereGeometry(1.8, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#5a3b52', [1.9, 1.1, -13], [0.1, 0.2, 0.3], [1.9, 0.95, 0.75]);
  p.box(6.4, 0.24, 0.24, '#7a4d5a', [1.9, 1.15, -11.7], [0, 0, 0.3]).tube(0.12, 0.17, 5.4, '#7a4d5a', [1.6, 3.4, -13], [0, 0, 0.24]).box(2.6, 0.12, 0.12, '#7a4d5a', [0.95, 4.9, -12.9], [0, 0, 0.24]);
  p.add(new THREE.PlaneGeometry(2.2, 2, 6, 6), '#d9cfe8', [1.25, 3.85, -12.85], [0, 0, 0.24]).add(new THREE.PlaneGeometry(2.2, 2, 6, 6), '#d9cfe8', [1.25, 3.85, -12.86], [0, Math.PI, -0.24]);
  // Torches, shells and stones along the water.
  const fires: [number, number, number][] = [[-3.35, 3.5, -2.9], [3.35, 3.5, -2.9], [-7, 2.7, -3.4], [7, 2.7, -3.4]];
  for (const [x, y, z] of fires) p.tube(0.11, 0.13, y + 0.4, '#7a4a2c', [x, y / 2 - 0.4, z]).add(new THREE.CylinderGeometry(0.3, 0.16, 0.42, 14), '#4a3a5c', [x, y - 0.12, z]);
  for (let i = 0; i < 16; i++) p.ball(0.12 + (i % 4) * 0.06, ['#8d86a9', '#ff9bb8', '#e8d2a6', '#6f6990'][i % 4], [((i * 53) % 21) - 10, 0, -3.5 - (i % 3) * 0.45], [1.2, 0.7, 1]);
  on.solidOf(b, p);

  on.halo(b, '#ff7a45', [8.6, 5.7, -24], 5, 0.7);
  fires.forEach(([x, y, z], i) => {
    const flame = on.litOf(b, new Props().add(new THREE.ConeGeometry(0.25, 0.85, 12), '#ff8f3f', [0, 0.42, 0]).add(new THREE.ConeGeometry(0.15, 0.55, 12), '#ffe27a', [0, 0.3, 0.1]));
    flame.position.set(x, y, z);
    const light = on.halo(b, '#ff9d3f', [x, y + 0.4, z + 0.3], 3.6, 0.65);
    b.moves.push((t) => {
      const k = Math.sin(t * 11 + i * 2) * 0.12 + Math.sin(t * 17 + i) * 0.08;
      flame.scale.set(1 - k * 0.5, 1 + k, 1 - k * 0.5);
      flame.rotation.z = Math.sin(t * 5 + i) * 0.1;
      light.scale.setScalar(3.6 + k * 2);
    });
  });
  // A crab with somewhere to be.
  const c = new Props().ball(0.3, '#ff6b4a', [0, 0.26, 0], [1.3, 0.75, 0.9]);
  for (const s of [-1, 1]) {
    c.ball(0.15, '#ff6b4a', [s * 0.5, 0.36, 0.14]).ball(0.07, '#ffffff', [s * 0.13, 0.52, 0.16]).ball(0.035, '#12121f', [s * 0.13, 0.53, 0.22]);
    for (let k = 0; k < 3; k++) c.tube(0.035, 0.03, 0.34, '#d94f35', [s * (0.36 + k * 0.05), 0.12, -0.14 + k * 0.14], [0, 0, s * 0.8]);
  }
  const crab = on.solidOf(b, c);
  b.moves.push((t) => {
    const k = Math.sin(t * 0.35);
    crab.position.set(k * 4.6, 0.05 + Math.abs(Math.sin(t * 9)) * 0.05, -2.9);
    crab.rotation.z = Math.sin(t * 9) * 0.06;
  });
  on.specks(b, 46, ['#d8ff4a', '#fff6a8', '#9fd0ff'], { at: [0, 4, -4], size: [16, 9, 6] }, 0.02, 7);
}
