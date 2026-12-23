import * as THREE from 'three';
import { expect, it } from 'vitest';
import { soften } from '../stage/light';

it('gives every face that meets at a corner the same way out, so its ink line stays closed', () => {
  const g = new THREE.BoxGeometry(1, 1, 1);
  soften(g);
  const ways = new Map<string, Set<string>>();
  const p = g.attributes.position;
  const soft = g.attributes.soft;
  for (let i = 0; i < p.count; i++) {
    const at = [p.getX(i), p.getY(i), p.getZ(i)].join();
    const way = [soft.getX(i), soft.getY(i), soft.getZ(i)].map((v) => v.toFixed(3)).join();
    ways.set(at, (ways.get(at) ?? new Set()).add(way));
  }
  expect(ways.size).toBe(8);
  expect([...ways.values()].every((w) => w.size === 1)).toBe(true);
});
