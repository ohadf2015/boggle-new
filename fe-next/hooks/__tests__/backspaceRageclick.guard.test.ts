import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..');

function backspaceKeyFiles(): string[] {
  const out = execSync("git grep -l 'useBackspaceKey(' -- 'components/*.tsx' 'app/*.tsx'", { cwd: ROOT, encoding: 'utf8' });
  return out.split('\n').filter((f) => f && !f.includes('__tests__'));
}

describe('backspace keys stay out of rage-click counts', () => {
  it('Given a backspace key built on useBackspaceKey, When it renders, Then its element carries ph-no-rageclick', () => {
    const files = backspaceKeyFiles();
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const src = readFileSync(join(ROOT, file), 'utf8');
      const spread = src.indexOf('{...backspaceHold}');
      expect(spread, file).toBeGreaterThan(-1);
      const open = src.lastIndexOf('<', spread);
      const close = src.indexOf('>', spread);
      expect(src.slice(open, close), file).toContain('ph-no-rageclick');
    }
  });
});
