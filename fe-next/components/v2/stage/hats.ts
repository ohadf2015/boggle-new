/** What the marshmallows wear. The body is white, so hats and scarves carry the seat's colour. */
import * as THREE from 'three';
import { INK, type Kit, type Paint } from './kit';

const CREAM = '#fff3da';
/** Where the head ends. */
const TOP = 1.5;
/** How far back the ink of a crown or cone goes, so it shows around them and not across the head. */
const SEAM = 0.2;

/** Hats sit on top of the body. Index is `Look.hat`; 0 wears none. `tint` is shared, so a new seat colour recolours the hat. */
export function hat(kit: Kit, i: number, tint: Paint): THREE.Group | null {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string | THREE.Material, x = 0, y = 0, z = 0, line = 0.045) => {
    const m = new THREE.Mesh(geo, typeof color === 'string' ? kit.toon(color) : color);
    m.position.set(x, y, z);
    if (line) kit.outline(m, line);
    g.add(m);
    return m;
  };
  const ball = (r: number) => kit.geo(`ball${r}`, () => new THREE.SphereGeometry(r, 24, 18));
  const slice = (top: number, bottom: number, h: number) => kit.geo(`slice${top},${bottom}`, () => new THREE.CylinderGeometry(top, bottom, h, 32));
  switch (i) {
    case 1: { // party cone, striped, on one corner
      const cone = new THREE.Group();
      const R = 0.36;
      const H = 0.78;
      for (let k = 0; k < 4; k++) {
        const m = new THREE.Mesh(slice(R * (1 - (k + 1) / 4), R * (1 - k / 4), H / 4), k % 2 ? kit.toon('#ffffff') : tint);
        m.position.y = (k + 0.5) * (H / 4);
        cone.add(m);
      }
      // The stripes are painted on one solid cone, which carries the line and the shadow.
      const whole = new THREE.Mesh(kit.geo('cone', () => new THREE.ConeGeometry(R * 0.98, H * 0.98, 32)), tint);
      whole.position.y = H / 2;
      kit.outline(whole, 0.05, SEAM);
      const tip = new THREE.Mesh(ball(0.12), kit.toon('#3fe3f2'));
      tip.position.y = H;
      kit.outline(tip, 0.035);
      cone.add(whole, tip);
      g.add(cone);
      g.rotation.z = -0.24;
      g.position.x = 0.2;
      break;
    }
    case 2: { // woolly hat
      add(kit.geo('dome', () => new THREE.SphereGeometry(0.53, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), tint, 0, 0.02).scale.set(1, 0.82, 0.92);
      add(kit.geo('brim', () => new THREE.TorusGeometry(0.49, 0.11, 8, 22)), CREAM, 0, 0.02, 0, 0.035).rotation.x = Math.PI / 2;
      add(ball(0.16), CREAM, 0, 0.52, 0, 0.035);
      break;
    }
    case 3: { // propeller
      add(kit.geo('cap', () => new THREE.SphereGeometry(0.44, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2)), tint).scale.y = 0.7;
      add(kit.geo('pin', () => new THREE.CylinderGeometry(0.03, 0.03, 0.22)), INK, 0, 0.38, 0, 0);
      g.userData.spin = add(kit.box(0.95, 0.06, 0.17, 0.02), '#ffd84d', 0, 0.5, 0, 0.035);
      break;
    }
    case 4: { // sprout
      add(kit.geo('stem', () => new THREE.CylinderGeometry(0.035, 0.045, 0.34)), '#7ad15a', 0, 0.15, 0, 0.03);
      for (const s of [-1, 1]) {
        const l = add(ball(0.22), '#a5ec5f', s * 0.22, 0.36, 0, 0.035);
        l.scale.set(1.15, 0.36, 0.7);
        l.rotation.z = s * 0.45;
      }
      break;
    }
    case 5: { // flower
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        add(ball(0.14), tint, 0.3 + Math.cos(a) * 0.19, 0.12 + Math.sin(a) * 0.19, 0.18, 0.035);
      }
      add(ball(0.13), CREAM, 0.3, 0.12, 0.28, 0.03);
      break;
    }
    case 6: { // headphones
      add(kit.geo('band', () => new THREE.TorusGeometry(0.68, 0.075, 12, 40, Math.PI)), kit.ink, 0, -0.5, 0, 0).scale.y = 0.95;
      for (const s of [-1, 1]) add(kit.box(0.2, 0.46, 0.46, 0.09), tint, s * 0.67, -0.5, 0, 0.04);
      break;
    }
    case 7: { // chef
      add(kit.geo('chef', () => new THREE.CylinderGeometry(0.36, 0.33, 0.24, 18)), tint, 0, 0.1);
      for (const [x, z] of [[-0.21, 0.06], [0.21, 0.06], [0, -0.16], [0, 0.18]]) add(ball(0.24), '#ffffff', x, 0.38, z, 0.04);
      break;
    }
    case 8: { // knight, the one from the logo
      const shell = add(kit.geo('helm', () => new THREE.SphereGeometry(0.66, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2)), tint, 0, -0.17, -0.02, 0.05);
      shell.scale.set(1, 0.92, 0.94);
      const visor = add(kit.box(1.32, 0.3, 0.5, 0.12), tint, 0, -0.08, 0.32, 0.045);
      visor.rotation.x = -0.12;
      for (let k = -2; k <= 2; k++) add(kit.box(0.09, 0.18, 0.04, 0.015), kit.ink, k * 0.2, -0.07, 0.575, 0).rotation.x = -0.12;
      for (const s of [-1, 1]) add(ball(0.13), tint, s * 0.67, -0.24, 0.05, 0.04);
      [0.17, 0.2, 0.15].forEach((r, k) => add(ball(r), '#ff5cab', 0, 0.5 + [0, 0.16, 0.2][k], [0, -0.14, -0.36][k], 0.04));
      break;
    }
    case 9: { // bomber goggles, pushed up
      add(kit.box(1.24, 0.13, 1.06, 0.05), kit.ink, 0, -0.1, 0, 0);
      const frame = add(kit.box(0.98, 0.34, 0.16, 0.14), tint, 0, -0.03, 0.52, 0.045);
      const glass = add(kit.box(0.8, 0.2, 0.1, 0.09), '#fff1a8', 0, -0.03, 0.575, 0);
      frame.rotation.x = glass.rotation.x = -0.18;
      break;
    }
    default:
      return null;
  }
  g.position.y = TOP;
  return g;
}

/** Gold, five points with a pearl on each, pushed onto one corner like in the 2D art. */
export function crown(kit: Kit): THREE.Group {
  const g = new THREE.Group();
  const gold = kit.toon('#ffc93d');
  const ring = new THREE.Mesh(kit.geo('ring', () => new THREE.LatheGeometry([[0.25, 0], [0.3, -0.105], [0.335, -0.11], [0.355, -0.085], [0.385, 0.085], [0.375, 0.11], [0.345, 0.115], [0.27, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 40)), gold);
  kit.outline(ring, 0.045, SEAM);
  g.add(ring);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const p = new THREE.Mesh(kit.geo('point', () => new THREE.ConeGeometry(0.105, 0.3, 20)), gold);
    p.position.set(Math.sin(a) * 0.27, 0.24, Math.cos(a) * 0.27);
    p.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2);
    kit.outline(p, 0.035, SEAM);
    const pearl = new THREE.Mesh(kit.geo('pearl', () => new THREE.SphereGeometry(0.07, 18, 14)), gold);
    pearl.position.y = 0.19;
    kit.outline(pearl, 0.03, SEAM);
    p.add(pearl);
    g.add(p);
  }
  g.position.set(0.26, TOP + 0.07, 0.08);
  g.rotation.z = -0.26;
  return g;
}

/** A bow tie for every seat, so its colour shows even under a crown. */
export function bow(kit: Kit, tint: Paint): THREE.Group {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(kit.box(0.27, 0.25, 0.13, 0.06, 3), tint);
    wing.position.x = s * 0.17;
    wing.rotation.z = s * 0.16;
    kit.outline(wing, 0.035);
    g.add(wing);
  }
  const knot = new THREE.Mesh(kit.box(0.13, 0.16, 0.18, 0.05, 3), tint);
  kit.outline(knot, 0.035);
  g.add(knot);
  // Clear of the chest, or half of its ink line sinks in and the rest looks like a scribble.
  g.position.set(0, 0.55, 0.62);
  return g;
}
