/**
 * Shared Game Type Definitions
 * Used by both frontend and backend
 */

import type { BlastTileType, BlastTileState } from './blast';
import type { CustomAvatarConfig } from './customAvatar';

// ==================== Core Types ====================

export type Language = 'he' | 'en' | 'sv' | 'ja' | 'es' | 'ru' | 'fr' | 'de';

export type GameState = 'waiting' | 'in-progress' | 'finished' | 'validating';

/**
 * Canonical multiplayer game mode. Identifies live rules + state for an
 * in-progress MP room (classic Boggle, blast, word-hunt, wheel-rush).
 *
 * This is NOT the right type for:
 * - Standalone modes (daily / adventure / endless / drill / single player)
 *   which have their own local types in their respective modules.
 */
/** Who can find a room: everyone (open games list), the host's friends, or only people with the code/link. */
export type RoomVisibility = 'public' | 'friends' | 'private';

export type GameMode = 'classic' | 'blast' | 'word-hunt' | 'wheel-rush' | 'word-tower' | 'crossword' | 'wordcraft';
export type GameModeSelection = GameMode | 'random';

export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';

export type PresenceStatus = 'active' | 'idle' | 'afk';

/** Chat history entry (also matches ChatMessagePayload in socket.ts) */
export interface ChatHistoryEntry {
  username: string;
  message: string;
  timestamp: number;
  isHost: boolean;
}

export type LetterGrid = string[][];

// ==================== Game Configuration ====================

export interface Difficulty {
  nameKey: string;
  rows: number;
  cols: number;
}

export interface DifficultySettings {
  EASY: Difficulty;
  MEDIUM: Difficulty;
  HARD: Difficulty;
}

export interface MinWordLengthOption {
  value: number;
  labelKey: string;
}

// ==================== Grid Types ====================

export interface GridPosition {
  row: number;
  col: number;
  letter?: string;
}

// ==================== User Types ====================

export interface Avatar {
  customAvatar?: CustomAvatarConfig;
}

export interface BaseUser {
  username: string;
  avatar: Avatar;
  isHost: boolean;
}

/**
 * Live state of one seat. Both GameUser types extend this, so every reader and writer
 * (presence, kick check, saved games) shares one set of names.
 */
export interface SeatPresence {
  joinedAt?: number;
  presenceStatus?: PresenceStatus;
  isWindowFocused?: boolean;
  lastActivityAt?: number;
  lastHeartbeatAt?: number;
  /** When the player's tab was hidden; unset while it is on screen. */
  hiddenSince?: number;
  awayWarnedAt?: number;
  /** Set while the connection is gone: when the seat may be freed. */
  heldUntil?: number;
  /** Sockets that held this seat before; one may be another open tab. */
  olderSocketIds?: string[];
  connectionStatus?: 'stable' | 'weak' | 'timeout' | 'unknown';
  missedHeartbeats?: number;
  _staleLogged?: boolean;
}

export interface GameUser extends BaseUser, SeatPresence {
  socketId: string;
  authUserId?: string | null;
  guestTokenHash?: string | null;
  playerId?: string | null;
  disconnected?: boolean;
  disconnectedAt?: number;
  isBot?: boolean;
  botDifficulty?: string;
  /** The teacher trying the student side of their own classroom room: never the host, never a student. */
  isPractice?: boolean;
}

export interface Spectator {
  socketId: string;
  username?: string;
  avatar: Avatar | null;
  authUserId: string | null;
  guestTokenHash: string | null;
  joinedAt: number;
}

// ==================== Word Types ====================

export interface WordSubmission {
  word: string;
  points: number;
  timestamp: number;
  isValid?: boolean;
  path?: GridPosition[];
}

export interface WordDetail {
  word: string;
  score: number;
  validated: boolean;
  isDuplicate: boolean;
  autoValidated?: boolean;
  comboBonus?: number;
  comboLevel?: number;
  fireRoundBonus?: number;
  fireRoundMultiplier?: number;
  validatedByCommunity?: boolean;
  isBot?: boolean;
  isAiVerified?: boolean;
  isPendingValidation?: boolean;
  potentialScore?: number;
  invalidReason?: string;
  aiReason?: string;
  inDictionary?: boolean;
  validationSource?: 'dictionary' | 'community' | 'ai' | 'cached' | 'none';
  isUnique?: boolean;
  /** First player to find this word (for first-to-find scoring) */
  foundBy?: string;
  /** Avatar of the first finder */
  foundByAvatar?: Avatar;
  /** Whether this player was the first to find this word */
  isFirstFinder?: boolean;
  /** Whether this word is from lesson vocabulary (classroom games only) */
  fromLesson?: boolean;
  /**
   * Server-clock submit time (Date.now()). Required for the scoreMultiplier
   * boost to verify a word landed inside the boost window (audit SRV-CRIT-1).
   * Optional so existing surfaces that don't need it stay backwards-compatible.
   */
  timestamp?: number;
  /**
   * How the word was submitted: keyboard or by dragging tiles.
   * Used for UI indicators (e.g., ⌨️ chip on desktop WordsLadder).
   */
  inputMethod?: 'kb' | 'drag';
}

/** Entry tracking who found a word first */
export interface FirstFinderEntry {
  username: string;
  avatar?: Partial<Avatar> | null;
  timestamp: number;
}

export interface AiApprovedWord {
  word: string;
  submitter: string;
  score: number;
  confidence: number;
}

// ==================== Score Types ====================

export interface PlayerScore {
  username: string;
  score: number;
  wordsFound: number;
  validWords: number;
  achievements: string[];
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  avatar: Avatar;
  isHost: boolean;
  wordsFound: number;
}

// ==================== Game Types ====================

export interface Game {
  gameCode: string;
  hostSocketId: string | null;
  hostUsername: string | null;
  hostPlayerId?: string | null;
  roomName: string;
  language: Language;
  users: Record<string, GameUser>;
  spectators?: Record<string, Spectator>;
  playerScores: Record<string, number>;
  /** Per-player accumulator for live-only event bonuses (golden/lightning/special-word/word-hunt board + target finder) that the end-of-game word recompute can't reconstruct. Added back into the final result score so it matches the in-game leaderboard. */
  playerEventBonuses?: Record<string, number>;
  playerWords: Record<string, string[]>;
  playerWordDetails: Record<string, WordDetail[]>;
  playerAchievements: Record<string, string[]>;
  playerCombos?: Record<string, number>;
  gameState: GameState;
  letterGrid: LetterGrid | null;
  letterPositions?: Map<string, GridPosition[]>;
  timerSeconds: number;
  remainingTime?: number;
  gameDuration?: number;
  tournamentId: string | null;
  reconnectionTimeout: ReturnType<typeof setTimeout> | null;
  hostReconnectionTimeout?: ReturnType<typeof setTimeout> | null;
  validationTimeout?: ReturnType<typeof setTimeout> | null;
  isRanked: boolean;
  /** Classroom-mode rooms skip auto-host-transfer (audit T4, 2026-05-10). */
  isClassroom?: boolean;
  /** Quick Play made this room (the duo bot only joins these). */
  isQuickPlay?: boolean;
  visibility?: RoomVisibility;
  allowLateJoin: boolean;
  createdAt: number;
  lastActivity: number;
  difficulty?: DifficultyLevel;
  minWordLength?: number;
  startedAt?: number;
  gameStartedAt?: number;
  firstWordFound?: boolean;
  startTime?: number;
  aiApprovedWords?: AiApprovedWord[];
  peerValidationWord?: AiApprovedWord | null;
  peerValidationVotes?: Record<string, 'valid' | 'invalid'>;
  /** Maps word to the first player who found it (for first-to-find scoring) */
  firstFinderMap?: Record<string, FirstFinderEntry>;
  /** Chat message history (persists across rounds, max 100 messages) */
  chatHistory?: ChatHistoryEntry[];
  /** Current game mode for multiplayer mode rotation */
  gameMode?: GameMode;
  /** History of game modes played in this room (for no-repeat rotation) */
  modeHistory?: GameMode[];
  /** Game session ID (incremented per round for stale-event detection) */
  gameSessionId?: number;
  /** Total words on board (calculated after start, cached for late joiners) */
  totalBoardWords?: number;
  /** Players who confirmed ready for next game */
  playersReadyForNextGame?: Record<string, boolean>;
  /** Blast mode state (present during blast games) */
  blastModeState?: {
    overlay: BlastTileOverlay[];
    seed: number | null;
    playerMoves: Record<string, number>;
    playerBonusMoves: Record<string, number>;
    [key: string]: unknown;
  } | null;
  /** Word hunt state (present during word-hunt games) */
  wordHuntState?: {
    targetWord: string;
    targetWordLength: number;
    targetFoundBy: string | null;
    eliminatedPlayers: string[];
    playerLives: Record<string, number>;
    isFirstFinderClaimed: boolean;
    discoveryWordCount?: number;
    [key: string]: unknown;
  } | null;
  /** Crossword race state (present during crossword MP games) */
  crosswordMpState?: CrosswordMpModeState | null;
}

export interface RoomPlayerAvatar {
  customAvatar?: CustomAvatarConfig;
  username?: string;
}

export interface ActiveRoom {
  gameCode: string;
  roomName: string;
  language: Language;
  playerCount: number;
  maxPlayers?: number;
  gameState: GameState;
  isRanked: boolean;
  createdAt: number;
  gameMode?: GameMode;
  playerAvatars?: RoomPlayerAvatar[];
}

// ==================== Word Hunt Types ====================

/** Letter feedback for Wordle-style target word guessing */
export type LetterFeedback = 'correct' | 'present' | 'absent';

/** Word Hunt mode state tracked per game */
export interface WordHuntModeState {
  targetWord: string;
  targetWordLength: number;
  /** Semantic category of the target word (e.g. 'animals'), or null if uncategorized */
  targetCategory?: string | null;
  playerLives: Record<string, number>;
  eliminatedPlayers: string[];
  targetFoundBy: string | null;
  isFirstFinderClaimed: boolean;
  /** How many players have found the target word (used for decreasing bonuses) */
  finderCount?: number;
  /** Per-player count of same-length target guesses (drives the guess-efficiency bonus) */
  playerAttempts?: Record<string, number>;
  discoveryWordCount?: number;
  /** Timestamp of last wordHandler life broadcast (prevents double broadcast with timer) */
  lastLifeUpdateAt?: number;
  /** Per-player timestamp of last clue broadcast (throttling) */
  lastClueAt?: Record<string, number>;
}

// ==================== Wheel Rush Types ====================

/** Puzzle definition for wheel-rush MP mode (mirrors daily WordWheelPuzzle) */
export interface WheelPuzzle {
  centerLetter: string;
  outerLetters: string[];
  allLetters: string[];
  /** Dictionary words formable from {center+outer} that include centerLetter */
  solutions?: string[];
}

/**
 * Per-player wheel-rush stats tracked during a game.
 *
 * NOTE — field semantics after the parallel-discovery redesign (words are no
 * longer locked/stolen; every player can independently claim any word):
 *   - `wordsLocked`  → total valid words this player claimed ("locked into
 *                       their own list"). No longer implies exclusivity.
 *   - `wordsStolen`  → repurposed as the player's FIRST-FINDER count: words this
 *                       player was the first in the room to submit.
 *   - `wordsStolenFromMe` → deprecated (no stealing); always 0. Kept for payload
 *                       shape stability with the results-screen consumers.
 * The field names are retained to avoid churning the results UI/i18n; the
 * meaning is documented here and surfaced with first-finder labels.
 */
export interface WheelRushPlayerStats {
  wordsLocked: number;
  wordsStolen: number;
  wordsStolenFromMe: number;
  bestWord: string;
  totalScore: number;
}

/** Wheel Rush mode state tracked per game */
export interface WheelRushModeState {
  puzzle: WheelPuzzle;
  /** Words each player has claimed. Parallel discovery: the same word can appear
   *  under multiple players — finding it is independent per player. */
  foundWords: Record<string, string[]>;
  /** word (UPPERCASE) → username of the first player in the room to find it.
   *  Drives the flat first-finder bonus; the word stays open to everyone else. */
  firstFinders: Record<string, string>;
  /** Timestamp when round started, for fog-of-war reveal gating */
  startedAt: number;
  /** Per-player domination stats for end-game awards screen */
  playerStats: Record<string, WheelRushPlayerStats>;
  /** Words (UPPERCASE) each player has already been paid the one-time
   *  reduced "repeat" score for. Caps the repeat bonus at a single credit per
   *  word so resubmitting it endlessly can't farm points. */
  repeatCredited?: Record<string, string[]>;
}


/** One player's live progress in a Crossword race. */
export interface CrosswordMpPlayerProgress {
  /** 0..100 correct-cell completion. */
  percent: number;
  solved: boolean;
  elapsedMs: number;
  score: number;
  /** Slots this player has filled correctly, limited to the puzzle's own slot ids. */
  solvedSlotIds?: string[];
}

/** Crossword race (parallel-race) multiplayer mode state. All players solve the
 *  SAME puzzle simultaneously; the server aggregates progress + ranks finishers. */
export interface CrosswordMpModeState {
  players: string[];
  /** The shared CrosswordPuzzle JSON. Typed `unknown` to avoid a shared→lib dep;
   *  the client casts it to CrosswordPuzzle. */
  puzzle: unknown;
  progress: Record<string, CrosswordMpPlayerProgress>;
  startedAt: number;
  /** Classroom grid only: slot id -> the lesson word as the teacher wrote it. */
  lessonWordBySlot?: Record<string, string>;
}

// ==================== Tournament Types ====================

export interface TournamentPlayer {
  socketId: string;
  username: string;
  avatar: Avatar;
  totalScore: number;
  roundScores: number[];
}

export interface Tournament {
  id: string;
  name: string;
  totalRounds: number;
  currentRound: number;
  status: 'created' | 'in-progress' | 'completed' | 'cancelled';
  players: Record<string, TournamentPlayer>;
  createdAt: number;
}

export interface TournamentStanding {
  rank: number;
  username: string;
  avatar: Avatar;
  totalScore: number;
  roundScores: number[];
}

// ==================== Blast Multiplayer Types ====================

/** Blast mode tile overlay for multiplayer */
export interface BlastTileOverlay {
  row: number;
  col: number;
  type: BlastTileType;
}

/** Per-player blast stats tracked during a game */
export interface BlastPlayerStats {
  maxCombo: number;
  /** Mirrors diamondsCollected for results screens that still read the old name */
  gemsCollected: number;
  /** Optional: stats saved before diamonds existed lack it */
  diamondsCollected?: number;
  /** Optional for the same reason: bombs detonated, chains included */
  bombsPopped?: number;
  /** Optional for the same reason: coin tiles cleared, chains included */
  coinsCollected?: number;
  wordsFound: string[];
  bestWord: string;
  tilesCleared: number;
  totalTileBonus: number;
  boardClears: number;
}

/** Blast mode state tracked per game */
/**
 * One player's INDEPENDENT blast board. In MP blast every player gets their own
 * board (same starting layout via the shared seed, but evolving independently),
 * so one player's tile clears never affect another's. Cloned lazily from the
 * BlastModeState template by getOrInitPlayerBoard.
 */
export interface BlastPlayerBoard {
  grid: string[][];
  tileStates: BlastTileState[][];
  overlay: BlastTileOverlay[];
  overlayMap: Map<string, BlastTileType>;
  seed: number;
  totalMoves: number;
  refillCount: number;
  /** ms epoch of the last in-place refresh; a dead-end report right after one is stale. */
  regeneratedAt?: number;
  /** Boards dealt for a Shuffle this round (capped). */
  shuffleRegens?: number;
}

export interface BlastModeState {
  overlay: BlastTileOverlay[];
  /** Pre-built lookup map from "row,col" → tile type for O(1) path queries */
  overlayMap: Map<string, BlastTileType>;
  /**
   * Per-player independent boards (MP). Keyed by username. Lazily populated by
   * getOrInitPlayerBoard from the shared template fields below. The top-level
   * grid/tileStates/overlay/seed act as the immutable STARTING template every
   * player's board is cloned from.
   */
  playerBoards?: Record<string, BlastPlayerBoard>;
  playerMoves: Record<string, number>;
  playerBonusMoves: Record<string, number>;
  /** Rich per-player stats for results page */
  playerStats: Record<string, BlastPlayerStats>;
  /**
   * Seeded PRNG seed for deterministic multiplayer refills.
   * Generated server-side in initBlastModeState and broadcast with startGame.
   */
  seed?: number;
  /** Server-authoritative letter grid for MP board sync */
  grid?: string[][];
  /** Server-authoritative tile states for MP board sync */
  tileStates?: BlastTileState[][];
  /** Tracks total moves across all players for seeded RNG sequencing */
  totalMoves?: number;
  /**
   * Wave number used to generate the overlay / distribution. Persisted so
   * server word-validation and client engine both use the same value the
   * overlay was rolled against (prevents overlay ↔ rules divergence).
   */
  wave?: number;
  /** Number of times the board has been regenerated in place (timer-era refills). */
  refillCount?: number;
}
