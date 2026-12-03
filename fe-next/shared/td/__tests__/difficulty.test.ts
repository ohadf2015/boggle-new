import { describe, it, expect } from 'vitest';
import { DIFFICULTY, START_GOLD, START_LIVES } from '../config';
import { createGame, spawnEnemy } from '../engine';
import { scoreRun } from '../score';
import { beginner, naive, simulate } from './policies';

describe('difficulty', () => {
  it('Given no difficulty, then the game is normal and keeps the normal numbers', () => {
    const s = createGame({ seed: 1 });
    expect(s.difficulty).toBe('normal');
    expect(s.gold).toBe(START_GOLD);
    expect(s.lives).toBe(START_LIVES);
  });

  it('Given easy, then enemies are weaker and the player starts richer; hard is the reverse', () => {
    const hp = (d: 'easy' | 'normal' | 'hard') => spawnEnemy(createGame({ seed: 1, difficulty: d }), 'grunt').maxHp;
    expect(hp('easy')).toBeLessThan(hp('normal'));
    expect(hp('hard')).toBeGreaterThan(hp('normal'));
    expect(createGame({ difficulty: 'easy' }).gold).toBeGreaterThan(START_GOLD);
    expect(createGame({ difficulty: 'easy' }).lives).toBeGreaterThan(START_LIVES);
  });

  it('Given the same play on easy and hard, then hard scores more', () => {
    const run = (d: 'easy' | 'hard') => {
      const s = createGame({ seed: 2, difficulty: d });
      s.phase = 'lost';
      s.wave = 6;
      return scoreRun(s).total;
    };
    expect(run('hard')).toBeGreaterThan(run('easy'));
    expect(DIFFICULTY.easy.score).toBeLessThan(DIFFICULTY.normal.score);
  });

  it(
    'Given a beginner who builds and upgrades without combos or runes, then easy is usually survived, while naive spam still loses normal',
    () => {
      const seeds = Array.from({ length: 12 }, (_, i) => i + 1);
      const easyWins = seeds.filter((seed) => simulate(beginner(), createGame({ seed, words: 8, difficulty: 'easy' })).phase === 'won').length;
      const normalNaive = seeds.filter((seed) => simulate(naive(), createGame({ seed, words: 8 })).phase === 'won').length;
      console.info('td beginner easy wins', easyWins, '/', seeds.length);
      expect(easyWins / seeds.length).toBeGreaterThanOrEqual(0.6);
      expect(normalNaive).toBe(0);
    },
    120_000,
  );

  it(
    'Given a beginner who wins on easy, then the win usually reads as silver or better, not bronze',
    () => {
      const wins = Array.from({ length: 12 }, (_, i) => createGame({ seed: i + 1, words: 8, difficulty: 'easy' }))
        .map((s) => simulate(beginner(), s))
        .filter((s) => s.phase === 'won')
        .map((s) => scoreRun(s));
      console.info('td beginner easy scores', wins.map((r) => r.total).join(' '));
      expect(wins.filter((r) => r.tier !== 'bronze').length / wins.length).toBeGreaterThanOrEqual(0.75);
    },
    120_000,
  );
});
