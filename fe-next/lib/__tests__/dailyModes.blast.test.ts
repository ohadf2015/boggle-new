import { afterEach, describe, expect, it, vi } from 'vitest';
import { DAILY_MODES, blastIsDaily, dailyModeEvent, dailyModeHref, dailyModesFor } from '../dailyModes';

const hunt = (language: string) => dailyModesFor(language).find((m) => m.id === 'word-hunt')!;

afterEach(() => vi.unstubAllEnvs());

describe('Blast 3D in the place of Word Hunt', () => {
  it.each(['en', 'he'])('is the daily in %s', (language) => {
    expect(dailyModeHref(hunt(language), language)).toBe(`/${language}/daily/blast-3d`);
    expect(dailyModeEvent(hunt(language))).toBe('blast-3d');
    // The place keeps its id, so streaks, chests and quests count it.
    expect(dailyModesFor(language).map((m) => m.id)).toEqual(DAILY_MODES.map((m) => m.id));
  });

  it.each(['sv', 'ja', 'es', 'ru'])('is Word Hunt in %s, whose words the game does not have', (language) => {
    expect(dailyModeHref(hunt(language), language)).toBe(`/${language}/daily/word-hunt`);
    expect(dailyModeEvent(hunt(language))).toBe('word-hunt');
  });

  it('goes back to Word Hunt everywhere with the switch', () => {
    vi.stubEnv('NEXT_PUBLIC_BLAST_DAILY_OFF', '1');
    expect(blastIsDaily('en')).toBe(false);
    expect(dailyModesFor('he')).toBe(DAILY_MODES);
  });
});
