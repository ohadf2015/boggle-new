import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTdGame } from '../useTdGame';
import { SAMPLE_WORDS } from '../sampleWords';
import { spawnEnemy, step } from '@/shared/td/engine';
import { PATH_LENGTH } from '@/shared/td/map';

const fill = (g: ReturnType<typeof useTdGame>) => {
  g.game.current.phase = 'wave';
  g.game.current.meter = g.game.current.meterMax;
};
const open = (g: { current: ReturnType<typeof useTdGame> }) => {
  fill(g.current);
  act(() => g.current.onEvents([{ type: 'meterFull' }]));
  expect(g.current.card).toBeNull();
  act(() => g.current.strike());
  const card = g.current.card!;
  if (card.step !== 'ask') throw new Error('expected a question');
  return card;
};
/** A boss one step from the gate, then the stage loop's steps fed back as it would every frame. */
const breach = (g: { current: ReturnType<typeof useTdGame> }) => {
  const s = g.current.game.current;
  s.lives = 20;
  const boss = spawnEnemy(s, 'golem');
  boss.dist = PATH_LENGTH - 0.5;
  boss.abilityIn = 99;
  act(() => {
    for (let i = 0; i < 10 && s.phase === 'wave'; i++) g.current.onEvents(step(s));
  });
};

describe('useTdGame rune strike', () => {
  it('Given a full meter, then nothing pops up until the player calls the strike, then the game runs in slow motion until a reinforcement is picked', () => {
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    const card = open(result);
    expect(result.current.controls.current.scale()).toBe(0.25);
    act(() => result.current.pick(card.answer.word));
    expect(result.current.card?.step).toBe('choose');
    const gold = result.current.game.current.gold;
    act(() => result.current.reinforce('gold'));
    expect(result.current.card).toBeNull();
    expect(result.current.game.current.gold).toBeGreaterThan(gold);
    expect(result.current.controls.current.scale()).toBe(1);
  });

  it('Given a wrong pick, then the right word shows, the card closes after a moment and the meter cools down', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    const card = open(result);
    act(() => result.current.pick(card.choices.find((c) => c !== card.answer.word)!));
    expect(result.current.card).toMatchObject({ reveal: true });
    expect(result.current.game.current.meterLockedFor).toBeGreaterThan(0);
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.card).toBeNull();
    vi.useRealTimers();
  });
});

describe('useTdGame outcome', () => {
  it('Given the question card is open at 2x speed, when a boss reaches the castle, then the run is lost, the card is gone and answers do nothing', () => {
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    act(() => result.current.toggleSpeed());
    const card = open(result);
    breach(result);
    expect(result.current.view.phase).toBe('lost');
    expect(result.current.card).toBeNull();
    expect(result.current.controls.current.scale()).toBe(0);
    const gold = result.current.game.current.gold;
    act(() => result.current.pick(card.answer.word));
    act(() => result.current.reinforce('gold'));
    expect(result.current.game.current.gold).toBe(gold);
  });

  it('Given the run is paused, then the stage clock stops, so nothing can reach the castle until play resumes', () => {
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    act(() => result.current.togglePause());
    expect(result.current.controls.current.scale()).toBe(0);
  });

  it('Given a lost run, when restarted, then a fresh run starts with no card', () => {
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS, { seed: 3 }));
    result.current.game.current.phase = 'wave';
    breach(result);
    act(() => result.current.restart());
    expect(result.current.view.phase).toBe('prep');
    expect(result.current.card).toBeNull();
    expect(result.current.game.current.lives).toBe(20);
  });
});

describe('useTdGame banner', () => {
  it('Given a wave starts, then its banner shows briefly and is gone after about a second', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useTdGame(SAMPLE_WORDS));
    act(() => result.current.onEvents([{ type: 'waveStart', wave: 2, bonus: 0 }]));
    expect(result.current.fx.banner).toMatchObject({ text: 'wave', n: 2 });
    act(() => vi.advanceTimersByTime(1200));
    expect(result.current.fx.banner).toBeNull();
    vi.useRealTimers();
  });
});
