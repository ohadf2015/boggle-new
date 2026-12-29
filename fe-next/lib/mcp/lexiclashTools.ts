/**
 * Read-only data behind the LexiClash MCP tools. Pure: no DB, no writes, no
 * personal data — everything here is already public on the site.
 */

import { dailyModesFor, dailyModeHref, type DailyModeId } from '@/lib/dailyModes';
import { getPuzzleNumber } from '@/utils/dailyChallenge/dateUtils';
import { getRotatedTodayWord, type Locale as WordLocale } from '@/app/[locale]/word-of-the-day/content';
import { getHowToPlayContent } from '@/app/[locale]/how-to-play/content';
import { MCP_LOCALES, SITE_ORIGIN, type McpLocale } from './siteInfo';

export function normalizeMcpLocale(value: unknown): McpLocale {
  return (MCP_LOCALES as readonly string[]).includes(value as string) ? (value as McpLocale) : 'en';
}

/** English names: the in-app titles are i18n keys, agents get one stable label. */
const DAILY_MODE_NAMES: Record<DailyModeId, string> = {
  'word-wheel': 'Word Wheel',
  'word-hunt': 'Word Hunt Survival',
  connections: 'Connections',
};

const abs = (path: string) => `${SITE_ORIGIN}${path}`;

function secondsUntilUtcMidnight(now: Date): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.floor((next - now.getTime()) / 1000);
}

export interface DailyChallengeInfo {
  date: string;
  puzzleNumber: number;
  resetsInSeconds: number;
  locale: McpLocale;
  url: string;
  modes: Array<{ id: DailyModeId; name: string; url: string; timed: boolean; optional: boolean }>;
  wordOfTheDay: { word: string; partOfSpeech: string; definition: string; example: string; url: string };
}

/** Today's daily challenge. Never includes the board or its answer. */
export function dailyChallengeInfo(localeInput: unknown, now: Date = new Date()): DailyChallengeInfo {
  const locale = normalizeMcpLocale(localeInput);
  // Same UTC day as getDailyChallengeDate(), taken from `now` so it is testable.
  const date = now.toISOString().slice(0, 10);
  const word = getRotatedTodayWord(locale as WordLocale, date);
  return {
    date,
    puzzleNumber: getPuzzleNumber(date),
    resetsInSeconds: secondsUntilUtcMidnight(now),
    locale,
    url: abs(`/${locale}/daily`),
    modes: dailyModesFor(locale).map((mode) => ({
      id: mode.id,
      name: mode.game ? 'Blast 3D' : DAILY_MODE_NAMES[mode.id],
      url: abs(dailyModeHref(mode, locale)),
      timed: mode.timed,
      optional: Boolean(mode.optional),
    })),
    wordOfTheDay: {
      word: word.word,
      partOfSpeech: word.partOfSpeech,
      definition: word.definition,
      example: word.example,
      url: abs(`/${locale}/word-of-the-day`),
    },
  };
}

const MODE_PATHS = { classic: '/multiplayer', blast: '/blast', 'word-hunt': '/daily/word-hunt' } as const;

export interface GameModesInfo {
  locale: McpLocale;
  intro: string;
  modes: Array<{ id: keyof typeof MODE_PATHS; title: string; description: string; steps: string[]; playUrl: string }>;
  scoring: Array<{ length: string; points: string; example: string }>;
  comboNote: string;
  howToPlayUrl: string;
  languages: McpLocale[];
}

/** Game modes and rules, from the same copy as /{locale}/how-to-play. */
export function gameModesInfo(localeInput: unknown): GameModesInfo {
  const locale = normalizeMcpLocale(localeInput);
  const content = getHowToPlayContent(locale);
  const modes = [
    { id: 'classic' as const, mode: content.gameModes.classic },
    { id: 'blast' as const, mode: content.gameModes.blast },
    { id: 'word-hunt' as const, mode: content.gameModes.wordHunt },
  ];
  return {
    locale,
    intro: content.introText,
    modes: modes.map(({ id, mode }) => ({
      id,
      title: mode.title,
      description: mode.description,
      steps: mode.steps.map((s) => `${s.title}: ${s.description}`),
      playUrl: abs(`/${locale}${MODE_PATHS[id]}`),
    })),
    scoring: content.scoring.rows.map((r) => ({ length: r.length, points: r.points, example: r.example })),
    comboNote: content.scoring.comboNote,
    howToPlayUrl: abs(`/${locale}/how-to-play`),
    languages: [...MCP_LOCALES],
  };
}

/** Multiplayer rooms use 4 characters, classroom codes 6. */
const ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;

export type PlayLinks =
  | {
      ok: true;
      locale: McpLocale;
      multiplayerUrl: string;
      singlePlayerUrl: string;
      dailyUrl: string;
      joinUrl?: string;
    }
  | { ok: false; error: string };

/** Links a person opens to start or join a game. Builds URLs only; creates nothing. */
export function playLinks(localeInput: unknown, roomCode?: string): PlayLinks {
  const locale = normalizeMcpLocale(localeInput);
  let joinUrl: string | undefined;
  if (roomCode !== undefined && roomCode !== '') {
    const code = roomCode.trim().toUpperCase();
    if (!ROOM_CODE_RE.test(code)) {
      return { ok: false, error: 'A room code is 4 to 8 letters or digits, e.g. AB12.' };
    }
    joinUrl = abs(`/${locale}/join/${code}`);
  }
  return {
    ok: true,
    locale,
    multiplayerUrl: abs(`/${locale}/multiplayer`),
    singlePlayerUrl: abs(`/${locale}/singleplayer`),
    dailyUrl: abs(`/${locale}/daily`),
    ...(joinUrl ? { joinUrl } : {}),
  };
}
