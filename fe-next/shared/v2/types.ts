/**
 * LexiClash v2 multiplayer: what the server and the screens say to each other.
 *
 * One rule keeps joining, reconnecting and playing on the same path: the server
 * always sends the WHOLE room as one player may see it (`RoomView`). A screen
 * draws whatever view it holds. `Fx` are short-lived extras (a hop, a wave) that
 * nobody misses if they get lost.
 */
import type { BlastPrize, BlastView } from './blast/types';
import type { ClassicView } from './classic/types';
import type { GlobeView } from './globe/types';
import type { HuntView } from './hunt/types';
import type { Prank, PrankView } from './prank';
import type { RarestView } from './rarest/types';

export type V2Lang = 'en' | 'he';

/** Longer than any seat list we draw well on a phone. */
export const MAX_SEATS = 8;
export const NAME_MAX = 14;
export const CODE_RE = /^[A-Z2-9]{4}$/;

/** Everything about how a character looks, as indexes into the client's lists. */
export interface Look {
  color: number;
  hat: number;
}
export const LOOK_COLORS = 8;
export const LOOK_HATS = 10;

export const EMOTES = ['wave', 'laugh', 'love', 'wow', 'grr', 'dance'] as const;
export type Emote = (typeof EMOTES)[number];

export const GAMES = ['classic', 'hunt', 'rarest', 'globe', 'blast', 'run'] as const;
export type GameId = (typeof GAMES)[number];

/** The games that work alone against everybody else's score. The other two need rivals at the table. */
export const DAILY_GAMES = ['run', 'rarest'] as const satisfies readonly GameId[];
export type DailyGame = (typeof DAILY_GAMES)[number];

export interface DailyRow {
  name: string;
  look: Look;
  score: number;
  wave?: number;
  waves?: number;
  stars?: number[];
  place: number;
  me: boolean;
}
export interface DailyView {
  day: string;
  game: DailyGame;
  /** 'off': the scores cannot be reached. Playing still works. */
  state: 'loading' | 'ok' | 'off';
  /** My one try, once it is in. */
  mine: { score: number; wave?: number; /** How many there were that day: nine at first. */ waves?: number; /** For every wave behind them. */ stars?: number[]; /** Null while the scores cannot be reached. */ place: number | null } | null;
  of: number;
  top: DailyRow[];
}

export type PhaseName =
  | 'lobby'
  | 'countdown'
  // Rarest Word
  | 'clue'
  | 'answer'
  | 'reveal'
  | 'standings'
  // World Clash
  | 'grab'
  | 'count'
  // Blast Arena
  | 'blast'
  // Classic
  | 'find'
  | 'only'
  // Word Hunt
  | 'hunt'
  | 'dig'
  | 'finale';

export interface PhaseView {
  name: PhaseName;
  /** Server clock, ms. */
  startedAt: number;
  /** Null when the phase waits for people, not for the clock. */
  endsAt: number | null;
  /** 1-based; 0 outside a game. */
  round: number;
  rounds: number;
}

export interface SeatView {
  id: string;
  name: string;
  look: Look;
  bot: boolean;
  connected: boolean;
  ready: boolean;
  score: number;
  /** Games won in this room, kept across rematches. */
  wins: number;
  /** Joined while a game was running: plays from the next round. */
  waiting: boolean;
  /** Letters typed or dug up so far this round, so others can feel the pressure. */
  typing: number;
  locked: boolean;
  x: number;
  z: number;
}

export interface WarmLetter {
  id: number;
  ch: string;
  x: number;
  z: number;
}

/** The lobby toy: everybody runs around and collects the letters of one word. */
export interface WarmView {
  word: string;
  /** Slots already filled, in word order. */
  got: boolean[];
  letters: WarmLetter[];
  /** Words this room has built together. */
  built: number;
}

export interface RoomView {
  code: string;
  lang: V2Lang;
  /** The game on the table: being played, or just finished. */
  game: GameId;
  /** The one that starts when everybody is ready. */
  next: GameId;
  you: string;
  /** Server clock when this view was made; the client lines its own clock up with it. */
  now: number;
  phase: PhaseView;
  seats: SeatView[];
  bots: number;
  /** Set once somebody is ready: the game starts then, even if others are not. */
  startsAt: number | null;
  warm: WarmView | null;
  rarest: RarestView | null;
  globe: GlobeView | null;
  blast: BlastView | null;
  classic: ClassicView | null;
  hunt: HuntView | null;
  /** Only in the finale. */
  prank: PrankView | null;
  /** Set when this is today's daily game. */
  daily: DailyView | null;
}

export type Action =
  | { t: 'ready'; on: boolean }
  | { t: 'bots'; n: number }
  | { t: 'look'; look: Look }
  | { t: 'name'; name: string }
  | { t: 'move'; x: number; z: number }
  | { t: 'grab'; id: number }
  | { t: 'emote'; e: Emote }
  | { t: 'typing'; n: number }
  | { t: 'answer'; word: string }
  | { t: 'game'; game: GameId }
  /** World Clash: the tiles under my finger so far. The reply says whether they spell a word. */
  | { t: 'trace'; path: number[] }
  | { t: 'swipe'; path: number[] }
  /** Blast Arena, the same pair: blocks by id, because they move. Classic and Word Hunt: places on the board. */
  | { t: 'feel'; ids: number[] }
  | { t: 'pop'; ids: number[] }
  /** Blast Arena, while I hold the bomb: throw it at this one. */
  | { t: 'aim'; seat: string }
  /** I came last: this one for the winner. */
  | { t: 'prank'; kind: Prank }
  /** Blast Run: take this one of the charms on offer. */
  | { t: 'charm'; i: number };

export type Refusal =
  | 'busy'
  | 'bad-request'
  | 'not-now'
  | 'too-short'
  | 'no-fit'
  | 'unknown'
  | 'is-clue'
  | 'locked'
  | 'used'
  | 'late'
  | 'longer'
  | 'full'
  | 'forbidden'
  | 'gone';

export type Result = { ok: true; word?: boolean } | { ok: false; why: Refusal };

export type Fx =
  | { k: 'move'; id: string; x: number; z: number }
  | { k: 'emote'; id: string; e: Emote }
  | { k: 'typing'; id: string; n: number }
  | { k: 'grab'; id: string; ch: string; slot: number; x: number; z: number }
  | { k: 'cheer'; word: string }
  | { k: 'drop'; id: string }
  | { k: 'trace'; id: string; path: number[] }
  | { k: 'claim'; id: string; word: string; path: number[]; /** Land that came along: splashed or closed in. */ more: number[]; stole: number; gain: number; star: boolean; /** What was in the star. */ prize?: 'boom' | 'comets' | 'gold'; /** They had taken my land moments before. */ payback?: string }
  | { k: 'bomb'; what: 'land' | 'pass' | 'blow'; /** Who has it now, or had it. */ id: string; from?: string; gain?: number }
  | { k: 'prank'; id: string; on: string; kind: Prank }
  | { k: 'wave'; id: string; what: 'clear' | 'heart' | 'won' | 'lost'; wave: number }
  | { k: 'pop'; id: string; word: string; ids: number[]; /** Blocks that went along. */ more: number[]; gain: number; streak: number; bomb: boolean; prize?: BlastPrize; /** Who got the stones. */ hit?: string; stones: number }
  /** Classic. The word itself stays between the room and whoever found it. */
  | { k: 'find'; id: string; /** Letters. */ n: number; gain: number; streak: number; gold: boolean }
  /** Word Hunt: a word dug, and this many letters of the secret came up. */
  | { k: 'dig'; id: string; n: number; hot: number; gain: number }
  | { k: 'treasure'; id: string; gain: number; first: boolean };

export type AwardKind = 'rarest' | 'snap' | 'crowd' | 'climber' | 'quick' | 'longest' | 'thief' | 'stars' | 'busy' | 'bigpop' | 'stones' | 'streak' | 'only' | 'golds' | 'finds';
export interface Award {
  kind: AwardKind;
  seat: string;
  word?: string;
  n?: number;
  with?: string;
}

export interface HelloRequest {
  /** Empty: open a room of my own. */
  code?: string;
  /** Today's daily game, alone, instead of a room. */
  daily?: DailyGame;
  name: string;
  look: Look;
  lang: V2Lang;
}
export type HelloReply =
  | { ok: true; view: RoomView; /** The code asked for had no room, so this one was opened under it. */ reopened: boolean }
  | { ok: false; why: Refusal };
