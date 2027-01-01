/**
 * vs-Blooket page describes the missed-question follow-up each product offers,
 * without redoing the Kahoot Unplugged product CTAs.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const PAGE = join(__dirname, '..', 'page.tsx');
const EN = join(__dirname, '..', '..', '..', '..', 'translations', 'en.js');
const HE = join(__dirname, '..', '..', '..', '..', 'translations', 'he.js');

describe('lexiclash-vs-blooket Gaps Set honesty foil', () => {
  const page = readFileSync(PAGE, 'utf8');
  const en = readFileSync(EN, 'utf8');
  const he = readFileSync(HE, 'utf8');

  it('mounts the Blooket Gaps Set honesty strip on the vs page', () => {
    expect(page).toContain('strip="blooketGapsSet"');
    expect(page).toContain('locale={locale}');
  });

  it('compares the Blooket new-set suggestion with the live reteach link', () => {
    expect(page).toMatch(/Incorrect %/);
    expect(page).toMatch(/most often answered incorrectly/);
    expect(page).toMatch(/live reteach game/);
    expect(page).not.toMatch(/#1[0-9]{3}[^0-9a-fA-F]/);
    expect(page).not.toMatch(/blooketapp/i);
  });

  it('does not re-implement the Kahoot Unplugged CTA product surface', () => {
    expect(page).not.toContain('MissGapUnpluggedReteachLiveCta');
    expect(page).not.toContain('missGapUnpluggedReteachDeeplink');
    expect(page).not.toContain('kahoot.com/blog/2026/09/21');
  });

  it('ships en/he education.vsBlooket.gapsSet copy', () => {
    for (const src of [en, he]) {
      expect(src).toContain('"vsBlooket"');
      expect(src).toContain('"gapsSet"');
      expect(src).toMatch(/Blooket Plus/);
      expect(src).toMatch(/Incorrect %/);
      expect(src).not.toMatch(/Gaps Set|Incorrect%|#1124/);
    }
  });
});
