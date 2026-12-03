import { describe, it, expect } from 'vitest';
import { createGame } from '../engine';
import { idle, naive, simulate, strategic, type Policy } from './policies';

const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1);
const winRate = (make: () => Policy) => SEEDS.filter((seed) => simulate(make(), createGame({ seed, words: 8 })).phase === 'won').length / SEEDS.length;

describe('tower defence difficulty gate (15 seeded waves, many seeds)', () => {
  it('Given a player who builds nothing, then the castle falls', () => {
    expect(simulate(idle, createGame({ seed: 1, words: 8 })).phase).toBe('lost');
  });

  it(
    'Given naive, strategic and lesson-blind players, then only strategy wins, and knowing the words wins much more often',
    () => {
      const rates = {
        naive: winRate(() => naive()),
        strategic: winRate(() => strategic({ lesson: true })),
        lessonBlind: winRate(() => strategic({ lesson: false })),
      };
      console.info('td win rates', JSON.stringify(rates));
      expect(rates.naive).toBe(0);
      expect(rates.strategic).toBeGreaterThanOrEqual(0.5);
      expect(rates.strategic).toBeLessThanOrEqual(0.9);
      expect(rates.lessonBlind).toBeGreaterThan(0);
      expect(rates.strategic - rates.lessonBlind).toBeGreaterThanOrEqual(0.2);
    },
    120_000,
  );

  it('Given two seeds, then their waves differ, and one seed always replays the same run', () => {
    const a = createGame({ seed: 1, words: 8 }).plan;
    const b = createGame({ seed: 2, words: 8 }).plan;
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
    expect(JSON.stringify(simulate(strategic({ lesson: true }), createGame({ seed: 5, words: 8 }), 300))).toBe(
      JSON.stringify(simulate(strategic({ lesson: true }), createGame({ seed: 5, words: 8 }), 300)),
    );
  });
});
