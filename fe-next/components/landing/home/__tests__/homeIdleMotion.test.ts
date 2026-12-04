import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Ornamental motion on the home grid may play a short flourish. On a touch phone it must then
 * hold the resting frame (a phone left on home was heating up).
 */

const HOME = path.resolve(__dirname, '..');

function read(name: string): string {
  return fs.readFileSync(path.join(HOME, name), 'utf8');
}

describe('home idle motion stays off the main thread and then rests on a phone', () => {
  it('a touch phone stops home ornamental loops after a short flourish', () => {
    const grid = read('HomeModeGrid.module.css');
    expect(grid).toMatch(/@media\s*\(hover:\s*none\)\s*and\s*\(pointer:\s*coarse\)/);
    expect(grid).toMatch(/animation-iteration-count:\s*2/);
    // The cap must come after the `infinite` shorthand or the shorthand wins.
    expect(grid.lastIndexOf('animation-iteration-count: 2')).toBeGreaterThan(
      grid.lastIndexOf('infinite'),
    );
  });
});
