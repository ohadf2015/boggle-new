import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickRivalReminderCopy } from '../rivalReminderCopy';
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

  it('is the game a reminder names when a rival has finished it', () => {
    const text = (locale: 'en' | 'he' | 'sv') => Array.from({ length: 12 }, (_, i) => pickRivalReminderCopy({ userId: `u${i}`, date: '2026-12-29', hoursLeft: 8, locale, rivalUsername: 'Maya', mode: 'wordHunt' })).map((c) => `${c.title} ${c.body}`).join(' ');
    expect(text('en')).toContain('Blast 3D');
    expect(text('en')).not.toContain('Word Hunt');
    expect(text('he')).toContain('פיצוץ 3D');
    expect(text('sv')).not.toContain('3D');
  });
});
