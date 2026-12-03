import { describe, it, expect } from 'vitest';
import { createGame, spawnEnemy, step, waveCount } from '../engine';
import { PATH_LENGTH } from '../map';
import type { TdState } from '../types';

const finalWaveWithOnly = (kind: 'king' | 'grunt', lives: number): TdState => {
  const s = createGame();
  s.phase = 'wave';
  s.wave = waveCount(s);
  s.spawnQueue = [];
  s.nextWaveIn = Infinity;
  s.lives = lives;
  const e = spawnEnemy(s, kind);
  e.dist = PATH_LENGTH - 2;
  return s;
};
const settle = (s: TdState) => {
  for (let i = 0; i < 600 && (s.phase === 'wave' || s.phase === 'prep'); i++) step(s);
  return s;
};

describe('run outcome', () => {
  it('Given the boss is the last enemy of the final wave, when it reaches the castle with lives to spare, then the run is lost', () => {
    expect(settle(finalWaveWithOnly('king', 20)).phase).toBe('lost');
  });

  it('Given a boss mid-run, when it reaches the castle, then the run is lost even with full lives', () => {
    const s = finalWaveWithOnly('king', 20);
    s.wave = 2;
    expect(settle(s).phase).toBe('lost');
  });

  it('Given a grunt as the last enemy, when it leaks with lives left, then the run is still won', () => {
    expect(settle(finalWaveWithOnly('grunt', 20)).phase).toBe('won');
  });
});
