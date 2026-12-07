import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * iPad landscape (1180×688) matches this unlayered query. It sizes
 * `.game-board-frame` from the viewport (~550px) while Blast's visible
 * letters sit in the tray (~369px). The layered `.blast-game` utility
 * cannot beat an unlayered rule, so a finger on ぱ lands on み.
 * animations.css loads late and owns the query — the reset has to live
 * here, unlayered, or the hit grid and the letters stay apart.
 */
const css = readFileSync(join(__dirname, '..', 'animations.css'), 'utf8');

const TABLET_LANDSCAPE =
  '@media (orientation: landscape) and (min-height: 601px) and (max-height: 900px) and (max-width: 1199px)';

function mediaBody(source: string, header: string): string {
  const stripped = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const start = stripped.indexOf(header);
  if (start < 0) return '';
  const open = stripped.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < stripped.length; i++) {
    if (stripped[i] === '{') depth++;
    else if (stripped[i] === '}') {
      depth--;
      if (depth === 0) return stripped.slice(open + 1, i);
    }
  }
  return '';
}

describe('blast hit grid stays on the letters on a landscape tablet', () => {
  it('the unlayered tablet query resets the blast frame to its tray, not the viewport', () => {
    const body = mediaBody(css, TABLET_LANDSCAPE);
    expect(body, 'tablet landscape query missing').not.toBe('');
    const blast = body.match(/\.blast-game\s+\.game-board-frame\s*\{([^}]*)\}/);
    expect(blast, 'blast frame still sized by the viewport inside the late tablet query').not.toBeNull();
    const rule = blast![1];
    expect(rule).toMatch(/--board-size:\s*100%/);
    expect(rule).toMatch(/width:\s*100%/);
    expect(rule).toMatch(/height:\s*100%/);
    expect(rule).toMatch(/max-width:\s*100%/);
    expect(rule).toMatch(/max-height:\s*100%/);
  });
});
