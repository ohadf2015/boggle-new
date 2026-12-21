/**
 * Comparison pages ("LexiClash vs X") must state the free tier the product delivers.
 * Free class play seats FREE_TIER_LIMITS.studentsPerClass (50) students, and the
 * dictionaries cover six languages. Old copy said "up to 30 students" and listed five
 * language codes under a "6 languages" heading, which teachers read as a smaller free tier.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';

const ROOT = path.resolve(__dirname, '../../..');
const APP_LOCALE = path.join(ROOT, 'app', '[locale]');

function sourceFiles(): string[] {
  const files: string[] = [path.join(ROOT, 'lib', 'comparison', 'comparisonTable.ts')];
  for (const dir of readdirSync(APP_LOCALE)) {
    if (!dir.startsWith('lexiclash-vs-')) continue;
    const full = path.join(APP_LOCALE, dir);
    for (const f of readdirSync(full)) {
      if (/\.(tsx?|json)$/.test(f)) files.push(path.join(full, f));
    }
  }
  return files;
}

describe('comparison page claims', () => {
  const files = sourceFiles();

  it('finds the comparison sources', () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(files.map((f) => [path.relative(ROOT, f), f]))(
    '%s states no student cap below the free tier',
    (_rel, file) => {
      // Competitor limits ("up to 20 resources", "Up to 100 students (Basic)") are quoted on
      // some pages, so only the retired LexiClash figure is matched.
      expect(FREE_TIER_LIMITS.studentsPerClass).toBe(50);
      expect(readFileSync(file, 'utf8')).not.toMatch(/\bup to 30\b/i);
    },
  );

  it.each(files.map((f) => [path.relative(ROOT, f), f]))(
    '%s lists all six languages wherever it lists codes',
    (_rel, file) => {
      const text = readFileSync(file, 'utf8');
      for (const m of text.matchAll(/\bEN\/HE(?:\/[A-Z]{2})+/g)) {
        expect(m[0].split('/').sort()).toEqual(['EN', 'ES', 'HE', 'JA', 'RU', 'SV']);
      }
    },
  );
});
