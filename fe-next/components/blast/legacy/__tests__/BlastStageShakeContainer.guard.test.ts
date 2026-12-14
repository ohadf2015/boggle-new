import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const src = readFileSync(join(__dirname, '..', 'BlastStage.tsx'), 'utf8');

// A wobble transform makes this wrapper the overlays' containing block; without `relative` they jump between two boxes.
describe('BlastStage board wrapper', () => {
  it('is always the containing block of its overlays, wobbling or not', () => {
    const block = src.slice(src.lastIndexOf('cn(', src.indexOf("'animate-neo-wobble'")), src.indexOf("'animate-neo-wobble'"));
    expect(block).toMatch(/'relative\b/);
  });

  it('keeps the light look: no hard board shake and no chain vignette gradient', () => {
    expect(src).not.toContain("'animate-neo-shake'");
    expect(src).not.toMatch(/rgba\(139,92,246/);
    expect(src).not.toContain('bg-linear-to-r from-neo-red');
  });
});
