import { describe, it, expect } from 'vitest';
import { DAILY_MODES, MODE_PRIORITY, pickPrimaryMode, pickNextUnplayedMode, pickUnplayedModes, playStateFromToday, requiredDailyModes, type DailyModePlayState } from '@/lib/dailyModes';

const fresh: DailyModePlayState = { wordHunt: 'new', wordWheel: 'new', connections: false };

describe('daily flow: wheel → hunt → connections', () => {
  it('lists the three challenges in play order; Word Tower is not one of them', () => {
    expect(DAILY_MODES.map((m) => m.id)).toEqual(['word-wheel', 'word-hunt', 'connections']);
    expect(MODE_PRIORITY).toEqual(['word-wheel', 'word-hunt', 'connections']);
    expect(DAILY_MODES.some((m) => m.path.startsWith('/word-tower'))).toBe(false);
  });
  it('only word wheel and word hunt are required; connections is optional', () => {
    expect(requiredDailyModes(DAILY_MODES).map((m) => m.id)).toEqual(['word-wheel', 'word-hunt']);
    expect(DAILY_MODES.filter((m) => m.optional).map((m) => m.id)).toEqual(['connections']);
  });
  it('starts the day on the word wheel, then the hunt, then connections', () => {
    expect(pickPrimaryMode(fresh)).toBe('word-wheel');
    expect(pickPrimaryMode({ ...fresh, wordWheel: 'played' })).toBe('word-hunt');
    expect(pickPrimaryMode({ ...fresh, wordWheel: 'played', wordHunt: 'won' })).toBe('connections');
    expect(pickPrimaryMode({ ...fresh, wordWheel: 'played', wordHunt: 'won', connections: true })).toBe('word-wheel');
  });
  it('hands off along the chain and lets optional steps be skipped', () => {
    expect(pickNextUnplayedMode(fresh, 'word-wheel')).toBe('word-hunt');
    expect(pickNextUnplayedMode({ ...fresh, wordWheel: 'played', wordHunt: 'won' }, 'word-hunt')).toBe('connections');
    // skipping connections (never played) clears the day: nothing after it
    expect(pickNextUnplayedMode({ ...fresh, wordWheel: 'played', wordHunt: 'won' }, 'connections')).toBeNull();
  });
  it('from Word Tower\'s own daily results, hands off to the challenge from its start', () => {
    expect(pickUnplayedModes(fresh, 'word-tower')).toEqual(['word-wheel', 'word-hunt', 'connections']);
    expect(pickNextUnplayedMode({ ...fresh, wordWheel: 'played' }, 'word-tower')).toBe('word-hunt');
    expect(pickNextUnplayedMode({ wordWheel: 'played', wordHunt: 'won', connections: true }, 'word-tower')).toBeNull();
  });
  it('a Word Tower daily climb today neither counts nor is offered', () => {
    const state = playStateFromToday({ wordHunt: false, wordWheel: false, wordTower: true, connections: false });
    expect(state).toEqual(fresh);
    expect(pickUnplayedModes(state, 'connections')).toEqual(['word-wheel', 'word-hunt']);
  });
});
