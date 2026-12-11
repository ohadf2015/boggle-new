import type { Avatar } from '@/shared/types/game';
import { readyTally } from './mpResultsView';

type Params = Record<string, string | number>;

export interface VerdictLineInput {
  rank: number;
  total: number;
  score: number;
  /** Someone else shares my rank. */
  tied: boolean;
  /** Nobody in the room scored. */
  allZero: boolean;
  /** The teacher hid placings: nothing about rank. */
  calm: boolean;
  /** Series final: the line is about the series. */
  series: boolean;
  /** I hold (or share) first with points. */
  iWon: boolean;
  /** Who stands first on the board (the series ladder on a final). */
  winnerName?: string;
}

export interface VerdictLine {
  key: string;
  params: Params;
  tone: 'win' | 'other' | 'neutral';
  /** "You're #3 of 4" when the headline is about someone else. */
  place: { key: string; params: Params } | null;
}

/** The one short line that opens the results: who won, then my place when it wasn't me. */
export function verdictLine({ rank, total, tied, allZero, calm, series, iWon, winnerName }: VerdictLineInput): VerdictLine {
  if (calm) return { key: 'mpUi.results.headCalm', params: {}, tone: 'neutral', place: null };
  if (allZero) return { key: 'mpUi.results.headAllZero', params: {}, tone: 'neutral', place: null };
  if (iWon) {
    if (tied) return { key: 'mpUi.results.headTiedFirst', params: {}, tone: 'win', place: null };
    return { key: series ? 'mpUi.results.headSeriesWon' : 'mpUi.results.verdictYouWon', params: {}, tone: 'win', place: null };
  }
  const place = { key: 'mpUi.results.verdictYourPlace', params: { rank, total } };
  if (!winnerName) return { key: 'mpUi.results.headPlace', params: { rank }, tone: 'other', place: null };
  return {
    key: series ? 'mpUi.results.verdictTheyWonSeries' : 'mpUi.results.verdictTheyWon',
    params: { name: winnerName },
    tone: 'other',
    place,
  };
}

/**
 * Horizontal anchor (% of the podium's width) for a reaction sent by a player
 * standing on the podium, so it rises from their column. MpPodium keeps the
 * DOM in rank order and stands the slots by CSS `order`: 2nd, 1st, 3rd from
 * the start edge — mirrored on a right-to-left page.
 */
export function reactionAnchorX(sender: string, podium: readonly string[], rtl: boolean): number | null {
  const top = podium.slice(0, 3);
  const idx = top.indexOf(sender);
  if (idx < 0) return null;
  const visual = [1, 0, 2].filter((i) => i < top.length);
  const slot = visual.indexOf(idx);
  const x = ((slot + 0.5) / visual.length) * 100;
  return Math.round(rtl ? 100 - x : x);
}

export interface ReadyPlayerInput {
  username: string;
  isHost?: boolean;
  isBot?: boolean;
  avatar?: Avatar;
}

export interface ReadyRosterEntry {
  username: string;
  avatar?: Avatar;
  ready: boolean;
  isMe: boolean;
}

/** Everyone who readies for the next round (the host starts it), in server order, lit when in. */
export function readyRoster(players: ReadyPlayerInput[], readyUsernames: string[], me: string | undefined) {
  const tally = readyTally(players, readyUsernames);
  const roster: ReadyRosterEntry[] = players
    .filter((p) => !p.isHost)
    .map((p) => ({ username: p.username, avatar: p.avatar, ready: tally.readySet.has(p.username), isMe: p.username === me }));
  return { players: roster, ready: tally.ready, total: tally.total };
}
