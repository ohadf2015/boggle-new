// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The classroom sky skin (join page, EducationHeader) is light but html keeps `.dark`,
// so every `dark:text-white` on a cream surface needs an `edu-sky:` counterpart.
const src = readFileSync(join(__dirname, '..', 'QuickLanguageSwitcher.tsx'), 'utf8');

describe('QuickLanguageSwitcher sky skin', () => {
  it('overrides dark text on every language row (names and flag fallback codes)', () => {
    expect(src).toMatch(/dark:text-white edu-sky:text-edu-ink/);
  });

  it('overrides the Arabic waitlist row', () => {
    expect(src).toContain('dark:text-white/70 edu-sky:text-edu-ink/70');
  });

  it('overrides the menu surface and trigger', () => {
    const matches = src.match(/edu-sky:bg-edu-surface edu-sky:text-edu-ink edu-sky:border-edu-line/g) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(2);
  });
});
