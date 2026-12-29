import { describe, it, expect } from 'vitest';
import { runShellCss, WIDE_MEDIA } from '../landscape';

describe('runShellCss', () => {
  const css = runShellCss();

  it('puts EVERY rule behind the landscape query — nothing may leak into the phone layout', () => {
    // One top-level block, and it is the media query itself.
    expect(css.trimStart().startsWith('@media')).toBe(true);
    expect(css.match(/@media/g)).toHaveLength(1);
    // Balanced braces: a stray close would end the query early and leak the rest.
    expect((css.match(/\{/g) ?? []).length).toBe((css.match(/\}/g) ?? []).length);
  });

  it('is keyed on the same query the predicate implements', () => {
    expect(css).toContain(WIDE_MEDIA);
  });

  it('lays the shell out as a grid with the board beside the stage, not under it', () => {
    expect(css).toContain('grid-template-areas');
    expect(css).toMatch(/"stage\s+board\s+words"/);
  });

  it('releases the phone column cap and the phone board cap', () => {
    expect(css).toContain('max-width: none');
    expect(css).toContain('--adv-board-max');
  });
});
