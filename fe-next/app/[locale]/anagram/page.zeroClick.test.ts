import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** Growth Radar rec 6487: zero-click `anagram svenska` on /sv/anagram. */
const SRC = fs.readFileSync(path.join(__dirname, 'page.tsx'), 'utf8');

function answerWordCount(): number {
  const m = SRC.match(/ANAGRAM_SVENSKA_ANSWER =\s*\n?\s*'([^']+)'/);
  expect(m, 'ANAGRAM_SVENSKA_ANSWER string').toBeTruthy();
  return m![1].trim().split(/\s+/).length;
}

describe('anagram hub zero-click (anagram svenska)', () => {
  it('repeats the query as a visible H2 with a 40–60 word answer under it', () => {
    expect(SRC).toContain("ANAGRAM_SVENSKA_QUESTION = 'anagram svenska'");
    expect(SRC).toContain('<h2');
    expect(SRC).toContain('{ANAGRAM_SVENSKA_QUESTION}');
    expect(SRC).toContain('{ANAGRAM_SVENSKA_ANSWER}');
    const n = answerWordCount();
    expect(n).toBeGreaterThanOrEqual(40);
    expect(n).toBeLessThanOrEqual(60);
  });

  it('emits FAQPage JSON-LD whose Question name matches the H2', () => {
    expect(SRC).toContain('FaqPageJsonLd');
    expect(SRC).toContain("q: ANAGRAM_SVENSKA_QUESTION");
    expect(SRC).toContain('a: ANAGRAM_SVENSKA_ANSWER');
    expect(SRC).not.toContain("from 'next/script'");
  });

  it('sends the Swedish tool CTA to the Swedish word solver, not the English-dictionary /anagram/[letters]', () => {
    const q = SRC.indexOf('{ANAGRAM_SVENSKA_ANSWER}');
    const cta = SRC.indexOf('/tools/word-solver', q);
    expect(SRC).not.toContain('/sv/anagram/listen');
    expect(SRC).not.toContain('Prova med listen');
    const play = SRC.indexOf('/multiplayer', q);
    expect(q).toBeGreaterThan(-1);
    expect(cta).toBeGreaterThan(q);
    expect(play).toBeGreaterThan(q);
  });

  it('keeps /sv/anagram noindex, consolidating onto the English page', () => {
    expect(SRC).toContain('robots: { index: false, follow: true }');
    expect(SRC).toContain('robots: { index: isEnglish, follow: true }');
  });
});
