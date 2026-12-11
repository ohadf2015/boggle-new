import { describe, it, expect } from 'vitest';
import { getPuzzleNumber } from '@/utils/dailyChallenge/dateUtils';
import {
  dailyChallengeInfo,
  gameModesInfo,
  playLinks,
  normalizeMcpLocale,
} from '../lexiclashTools';
import { SITE_ORIGIN } from '../siteInfo';

const NOON = new Date('2026-11-30T12:00:00Z');

describe('normalizeMcpLocale', () => {
  it('keeps a supported locale and falls back to en', () => {
    expect(normalizeMcpLocale('he')).toBe('he');
    expect(normalizeMcpLocale('xx')).toBe('en');
    expect(normalizeMcpLocale(undefined)).toBe('en');
  });
});

describe('dailyChallengeInfo', () => {
  it('names today (UTC), its puzzle number and when it resets', () => {
    const info = dailyChallengeInfo('en', NOON);
    expect(info.date).toBe('2026-11-30');
    expect(info.puzzleNumber).toBe(getPuzzleNumber('2026-11-30'));
    expect(info.resetsInSeconds).toBe(12 * 60 * 60);
    expect(info.url).toBe(`${SITE_ORIGIN}/en/daily`);
  });

  it('lists the daily modes with absolute play links and never the answer', () => {
    const info = dailyChallengeInfo('sv', NOON);
    const ids = info.modes.map((m) => m.id);
    expect(ids).toEqual(expect.arrayContaining(['word-wheel', 'word-hunt']));
    for (const mode of info.modes) {
      expect(mode.url.startsWith(`${SITE_ORIGIN}/sv/`)).toBe(true);
      expect(mode.name.length).toBeGreaterThan(0);
    }
    expect(JSON.stringify(info)).not.toMatch(/targetWord/);
  });

  it('does not list Word Tower among the daily modes', () => {
    const info = dailyChallengeInfo('en', NOON);
    expect(info.modes.map((m) => m.id)).toEqual(['word-wheel', 'word-hunt', 'connections']);
    expect(JSON.stringify(info.modes)).not.toMatch(/tower/i);
  });

  it('carries the word of the day for the locale', () => {
    const info = dailyChallengeInfo('en', NOON);
    expect(info.wordOfTheDay.word.length).toBeGreaterThan(0);
    expect(info.wordOfTheDay.definition.length).toBeGreaterThan(0);
    expect(info.wordOfTheDay.url).toBe(`${SITE_ORIGIN}/en/word-of-the-day`);
  });
});

describe('gameModesInfo', () => {
  it('describes the real modes with steps, play links and scoring', () => {
    const info = gameModesInfo('en');
    expect(info.modes.map((m) => m.id)).toEqual(['classic', 'blast', 'word-hunt']);
    for (const mode of info.modes) {
      expect(mode.steps.length).toBeGreaterThan(0);
      expect(mode.playUrl.startsWith(`${SITE_ORIGIN}/en/`)).toBe(true);
    }
    expect(info.scoring.length).toBeGreaterThan(0);
    expect(info.howToPlayUrl).toBe(`${SITE_ORIGIN}/en/how-to-play`);
    expect(info.languages).toEqual(['en', 'he', 'sv', 'ja', 'es', 'ru']);
  });
});

describe('playLinks', () => {
  it('returns start links for the locale', () => {
    const links = playLinks('he');
    expect(links.ok).toBe(true);
    if (!links.ok) return;
    expect(links.multiplayerUrl).toBe(`${SITE_ORIGIN}/he/multiplayer`);
    expect(links.singlePlayerUrl).toBe(`${SITE_ORIGIN}/he/singleplayer`);
    expect(links.dailyUrl).toBe(`${SITE_ORIGIN}/he/daily`);
    expect(links.joinUrl).toBeUndefined();
  });

  it('builds an uppercase join link for a room code', () => {
    const links = playLinks('en', ' ab12 ');
    expect(links.ok && links.joinUrl).toBe(`${SITE_ORIGIN}/en/join/AB12`);
  });

  it('rejects a code that is not a room code', () => {
    expect(playLinks('en', '../admin').ok).toBe(false);
    expect(playLinks('en', 'x').ok).toBe(false);
  });
});
