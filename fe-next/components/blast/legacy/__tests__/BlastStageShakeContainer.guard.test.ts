import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// A shake transform makes this wrapper the overlays' containing block; without `relative` they jump between two boxes.
describe('BlastStage board wrapper', () => {
  it('is always the containing block of its overlays, shaking or not', () => {
    const src = readFileSync(join(__dirname, '..', 'BlastStage.tsx'), 'utf8');
    const block = src.slice(src.lastIndexOf('cn(', src.indexOf("'animate-neo-shake'")), src.indexOf("'animate-neo-shake'"));
    expect(block).toMatch(/'relative\b/);
  });
});
