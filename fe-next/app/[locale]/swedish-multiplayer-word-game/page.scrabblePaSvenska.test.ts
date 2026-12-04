import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildLocaleLlms } from '../llms.txt/content';
import { dictionaryFloor } from '@/lib/seo/dictionaryStats';
import { GAME_PRESETS } from '@/components/multiplayer/lobby/gamePresets';
import { SCRABBLE_SV_ANSWER, SCRABBLE_SV_QUESTION, SV_DICT_FLOOR } from './content';

/** Growth Radar rec 2718: Bing grounds "scrabble på svenska" (111 groundings) but cites other domains. */
const SRC = fs.readFileSync(path.join(__dirname, 'page.tsx'), 'utf8');

describe('swedish-multiplayer-word-game GEO (scrabble på svenska)', () => {
  it('asks the query as a visible H2 above the feature grid and answers it in 40–60 quotable words', () => {
    // Given the page source
    // When the scrabble-på-svenska question and answer are rendered
    expect(SCRABBLE_SV_QUESTION).toMatch(/Scrabble på svenska/i);
    const q = SRC.indexOf('{SCRABBLE_SV_QUESTION}');
    expect(q).toBeGreaterThan(-1);
    expect(SRC).toContain('{SCRABBLE_SV_ANSWER}');
    // Then it sits in the first viewport, before the feature grid
    expect(q).toBeLessThan(SRC.indexOf('Varför spela LexiClash Multiplayer?'));
    // And the answer stands alone: subject named, query terms and real numbers present
    const a = SCRABBLE_SV_ANSWER;
    const words = a.split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(40);
    expect(words).toBeLessThanOrEqual(60);
    expect(a.startsWith('LexiClash')).toBe(true);
    expect(a).toMatch(/Scrabble på svenska/i);
    expect(a).toContain(`över ${SV_DICT_FLOOR} svenska ord`);
    expect(a).toMatch(/50 spelare/);
    expect(a).toContain(`${GAME_PRESETS.fast.timer * 60} sekunder`);
  });

  it('quotes the measured Swedish dictionary floor, never a hand-typed count', () => {
    expect(SV_DICT_FLOOR.replace(/\u00a0/g, ',')).toBe(dictionaryFloor('sv', 'sv'));
    expect(SRC).not.toMatch(/10 000|240 000/);
  });

  it('puts the question in FAQPage JSON-LD', () => {
    const faqs = SRC.slice(SRC.indexOf('const faqs = ['), SRC.indexOf('];', SRC.indexOf('const faqs = [')));
    expect(faqs).toContain('q: SCRABBLE_SV_QUESTION');
    expect(faqs).toContain('a: SCRABBLE_SV_ANSWER');
  });

  it('sends "mot datorn" readers to a room with bots, not to the bot-free solo round', () => {
    expect(SRC).toContain('Starta mot bottar');
    expect(SRC).not.toMatch(/Spela ensam så möter du datorstyrda/);
  });

  it('maps the query to the page in the Swedish llms.txt', () => {
    const sv = buildLocaleLlms('sv');
    expect(sv).toMatch(/scrabble på svenska/i);
    expect(sv).toContain('https://www.lexiclash.live/sv/swedish-multiplayer-word-game');
  });
});
