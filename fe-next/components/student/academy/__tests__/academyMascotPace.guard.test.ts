// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/** Per-frame durations (ms) of an animated WebP, read from its ANMF chunks. */
function frameDurations(file: string): number[] {
  const b = readFileSync(path.join(process.cwd(), 'public/mascot', file));
  const out: number[] = [];
  let i = 12;
  while (i + 8 <= b.length) {
    const tag = b.toString('ascii', i, i + 4);
    const size = b.readUInt32LE(i + 4);
    if (tag === 'ANMF') out.push(b.readUIntLE(i + 8 + 12, 3));
    i += 8 + size + (size & 1);
  }
  return out;
}

const CLEAR = ['winner', 'celebration', 'scared', 'knight', 'encouraging', 'waving', 'play'];

describe('Lexi on the Academy map idles calmly', () => {
  it.each(CLEAR)('%s-clear.webp matches the pace of its source art', (name) => {
    const clear = frameDurations(`${name}-clear.webp`);
    const src = frameDurations(`${name}.webp`);
    const total = (d: number[]) => d.reduce((a, b) => a + b, 0);
    expect(clear.length).toBeGreaterThan(1);
    // The cut-out twin once looped in 0.7-4s (40ms frames) while the source ran 5s: a pose change every ~0.5s.
    expect(total(clear)).toBeGreaterThanOrEqual(total(src) * 0.9);
    expect(total(clear)).toBeGreaterThanOrEqual(4000);
  });
});
