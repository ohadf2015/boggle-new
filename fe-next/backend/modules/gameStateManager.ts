/**
 * Game State Manager
 * Centralized game state management for Socket.IO
 *
 * ARCHITECTURE: This file is a thin facade that orchestrates focused modules:
 * - gameState/types.ts - Type definitions
 * - gameState/persistence.ts - Redis persistence
 * - userManager.ts - User CRUD, socket mappings
 * - scoreManager.ts - Player scores, words, leaderboard
 * - presenceManager.ts - Presence status, heartbeat
 * - peerValidationManager.ts - AI word tracking, peer validation
 * - spectatorManager.ts - Spectator CRUD and upgrades
 * - readyStateManager.ts - Ready-for-next-game tracking
 * - gameQueryManager.ts - Game queries, filtering
 * - hostManager.ts - Host transfer and eligibility
 */

// Types - re-export from centralized location
export type {
  GameState,
  GameUser,
  Spectator,
  AiApprovedWord,
  PlayerAchievement,
  GameCreationData,
  StateTransitionResult
} from './gameState/types';

import type { GameState, GameCreationData, StateTransitionResult } from './gameState/types';

// Persistence
import {
  persistGameState as doPersist,
  persistGameStateNow as doPersistNow,
  restoreGameFromRedis as doRestore,
  restoreAllGamesFromRedis as doRestoreAll,
  refreshRestoredGameFromRedis as doRefreshRestored,
  getAllGameCodesFromRedis,
  deleteGameFromRedis,
  clearPersistTimer
} from './gameState/persistence';

// Sub-modules with types
import * as userManager from './userManager';
import * as scoreManager from './scoreManager';
import * as presenceManager from './presenceManager';
import * as peerValidationManager from './peerValidationManager';
import * as spectatorManager from './spectatorManager';
import * as readyStateManager from './readyStateManager';
import * as gameQueryManager from './gameQueryManager';
import * as hostManager from './hostManager';
import * as metrics from '../utils/metrics';
import { gameCleanupEmitter } from '../events/gameCleanup';
import { endClassroomGameSession } from './classroomGameSession';

import type { GameBase, AddUserOptions, AuthContext } from './userManager';
import type { ScoreGameBase, AddWordOptions, LeaderboardPlayer } from './scoreManager';
import type { PresenceGameBase, PresenceData } from './presenceManager';
import type { PeerValidationGameBase } from './peerValidationManager';
import type { SpectatorGameBase, SpectatorOptions } from './spectatorManager';
import type { ReadyStateGameBase } from './readyStateManager';
import type { QueryGameBase } from './gameQueryManager';
import type { HostGameBase, TransferHostResult } from './hostManager';

import { clearEngagementTimeouts } from '../services/gameLifecycle/engagementTimeouts';
import timerManager from '../utils/timerManager';
import { clearOpponentWordFeed } from '../utils/opponentWordFeedBatcher';
import { clearPlayerFoundWords } from '../utils/playerFoundWordBatcher';
import { notifyRivalScore } from './rivalSocket';
import { restoreGameOnce } from './gameState/restoreOnce';
import { MAX_PLAYERS_PER_ROOM } from '../utils/consts';
import { LRUCache } from 'lru-cache';
import { publishCacheInvalidation, startCacheInvalidationListener, stopCacheInvalidationListener } from '../redis/cacheInvalidation';

import logger from '../utils/logger';
const { canTransition, transition, getValidEvents } = require('../utils/gameStateMachine');

// Re-exports for backwards compatibility
export type { GameSummary, DetailedGame, DetailedGamePlayer } from './gameQueryManager';
export type { SpectatorOptions, SpectatorInfo } from './spectatorManager';
export type { ReadyCountResult } from './readyStateManager';
export type { TransferHostResult } from './hostManager';

// Feature flag: when true, Redis is source of truth with local LRU cache
const REDIS_PRIMARY = process.env.REDIS_PRIMARY === 'true';

// Game storage (in-memory primary mode)
const games: Record<string, GameState> = {};

// LRU cache for Redis-primary mode — holds recently-accessed games in memory
// to avoid Redis round-trips on every getGame() call
const gameCache = new LRUCache<string, GameState>({
  max: parseInt(process.env.GAME_CACHE_MAX || '200', 10),
  ttl: 30 * 60 * 1000, // 30 min — stale games evicted automatically
});

// Active rooms cache (dirty-flag pattern to avoid O(n) on every call)
let activeRoomsCache: ReturnType<typeof gameQueryManager.getActiveRooms> | null = null;
let activeRoomsCacheDirty = true;

function markActiveRoomsDirty(): void {
  activeRoomsCacheDirty = true;
}

// Persistence helpers (bound to games object)
const persistGameState = (gameCode: string): void => doPersist(gameCode, games);
const persistGameStateNow = (gameCode: string): Promise<void> => doPersistNow(gameCode, games);
const restoreAllGamesFromRedis = (): Promise<number> => doRestoreAll(games);
const refreshRestoredGameFromRedis = async (gameCode: string): Promise<GameState | null> => {
  const game = await doRefreshRestored(gameCode, games);
  markActiveRoomsDirty();
  return game;
};

const restoreGameFromRedis = (gameCode: string): Promise<GameState | null> => restoreGameOnce(gameCode, games, doRestore);

// Type casting helper for sub-module calls
const asBase = <T>(game: GameState | null | undefined): T => game as unknown as T;

// Game CRUD Operations
function createGame(gameCode: string, data: GameCreationData): GameState {
  games[gameCode] = {
    gameCode,
    hostSocketId: data.hostSocketId,
    hostUsername: data.hostUsername,
    hostPlayerId: data.hostPlayerId,
    roomName: data.roomName || gameCode,
    language: data.language || 'en',
    users: {},
    spectators: {},
    playerScores: {},
    playerEventBonuses: {},
    playerWords: {},
    playerAchievements: {},
    playerCombos: {},
    gameState: 'waiting',
    letterGrid: null,
    timerSeconds: 180,
    tournamentId: null,
    reconnectionTimeout: null,
    isRanked: data.isRanked || false,
    rankedAllowedUserIds: data.rankedAllowedUserIds,
    isPrivate: data.isPrivate || false,
    isClassroom: data.isClassroom || false,
    isQuickPlay: data.isQuickPlay || false,
    visibility: data.visibility || 'public',
    allowLateJoin: data.allowLateJoin !== false,
    aiApprovedWords: [],
    peerValidationWord: null,
    peerValidationVotes: {},
    createdAt: Date.now(),
    lastActivity: Date.now(),
    gameSessionId: 0,
    playersReadyForNextGame: {},
    selectedVocabulary: new Set<string>(),
    gameMode: 'classic',
    modeHistory: []
  };
  markActiveRoomsDirty();
  persistGameState(gameCode);
  return games[gameCode];
}

function getGame(gameCode: string): GameState | null {
  return games[gameCode] || null;
}

/**
 * Async version of getGame that checks the LRU cache first, then Redis.
 * When REDIS_PRIMARY=true, this is the preferred accessor.
 * Handlers can migrate from getGame() → getGameAsync() incrementally.
 */
async function getGameAsync(gameCode: string): Promise<GameState | null> {
  // Fast path: in-memory hit (works in both modes)
  const local = games[gameCode];
  if (local) return local;

  if (!REDIS_PRIMARY) return null;

  // LRU cache hit
  const cached = gameCache.get(gameCode);
  if (cached) return cached;

  // Redis fetch
  const restored = await restoreGameFromRedis(gameCode);
  if (restored) {
    gameCache.set(gameCode, restored);
  }
  return restored;
}

function updateGame(gameCode: string, updates: Partial<GameState>, immediate = false): void {
  if (!games[gameCode]) return;
  Object.assign(games[gameCode], updates, { lastActivity: Date.now() });
  markActiveRoomsDirty();

  if (REDIS_PRIMARY) {
    // In Redis-primary mode, always persist immediately and update cache
    gameCache.set(gameCode, games[gameCode]);
    persistGameStateNow(gameCode);
    publishCacheInvalidation(gameCode);
  } else if (immediate) {
    persistGameStateNow(gameCode);
  } else {
    persistGameState(gameCode);
  }
}

function deleteGame(gameCode: string): void {
  const game = games[gameCode];
  if (!game) return;

  // Kill the per-second game tick interval FIRST. Without this, a game
  // deleted mid-round (cleanup sweep, host-left, abandonment) leaves its
  // interval registered until the original endTimestamp — each tick retains
  // the closure (io, game ref) and ends by calling endGame() on a dead game.
  // Leaked per-second intervals are a prime suspect in the OOM sawtooth.
  timerManager.clearTimer(`game:${gameCode}`);
  timerManager.clearTimer(`hostReconnect:${gameCode}`);
  if (game.validationTimeout) clearTimeout(game.validationTimeout);
  clearPersistTimer(gameCode);
  // Clear any pending delayed engagement timeouts to prevent
  // orphaned Supabase queries from disconnected sockets
  clearEngagementTimeouts(gameCode);
  // Clear tracked spam cooldown timers for this game
  timerManager.clearTimersWithPrefix(`spam:cooldown:${gameCode}:`);
  // Clear player reconnection timers
  timerManager.clearTimersWithPrefix(`reconnect:${gameCode}:`);
  // Clear feedback and other orphaned timers keyed by gameCode
  timerManager.clearTimer(`feedback:${gameCode}`);
  timerManager.clearTimer(`wordHuntEnd:${gameCode}`);

  userManager.cleanupUserMappings(asBase<GameBase>(game), gameCode);
  scoreManager.clearLeaderboardThrottle(gameCode);
  clearOpponentWordFeed(gameCode);
  clearPlayerFoundWords(gameCode);
  // Notify all per-game state holders (rushTiles, roundEvents, earthquake,
  // hint, wordHunt, bots) so games deleted WITHOUT a normal endGame —
  // abandonment sweep, empty-room cleanup, host-left pre-start — don't leak
  // their map entries and pending timers. Idempotent: a game that already
  // ended normally just re-runs no-op deletes.
  gameCleanupEmitter.emitGameEnd(gameCode);
  // Room-lifetime state (the bot roster) releases on deletion only — a round
  // ending emits gameEnd too and must not drop the room's bots.
  gameCleanupEmitter.emitGameDeleted(gameCode);
  // A classroom code outlives its room by up to four hours in Redis, so the
  // room going away is what has to kill it — every genuine teardown (closeRoom,
  // host-left, grace expiry, the empty-room and stale sweeps) converges here,
  // and none of them is a round ending. Fire-and-forget: it never throws, and a
  // Redis round-trip must not sit inside synchronous teardown bookkeeping.
  void endClassroomGameSession(gameCode);
  metrics.deleteRoom(gameCode);
  deleteGameFromRedis(gameCode);
  delete games[gameCode];
  gameCache.delete(gameCode);
  if (REDIS_PRIMARY) publishCacheInvalidation(gameCode);
  markActiveRoomsDirty();
}

const gameExists = (gameCode: string): boolean => !!games[gameCode];
const getGameCount = (): number => Object.keys(games).length;
const getAllGameCodes = (): string[] => Object.keys(games);

function forEachGame(callback: (gameCode: string, game: GameState) => void | boolean): void {
  for (const [gameCode, game] of Object.entries(games)) {
    if (callback(gameCode, game) === false) break;
  }
}

// State Transitions
function transitionGameState(gameCode: string, eventType: string, options: { immediate?: boolean } = {}): StateTransitionResult {
  const game = games[gameCode];
  if (!game) return { success: false, previousState: null, newState: null, error: `Game ${gameCode} not found` };

  const currentState = game.gameState;
  const result = transition(currentState, eventType);

  if (!result.success) {
    logger.debug('GAME_STATE', `Transition rejected for ${gameCode}: ${currentState} -> ${eventType} (${result.error})`);
    return { success: false, previousState: currentState, newState: null, error: result.error };
  }

  game.gameState = result.newState;
  game.lastActivity = Date.now();
  logger.info('GAME_STATE', `Game ${gameCode}: ${currentState} -> ${result.newState} (${eventType})`);

  if (options.immediate) persistGameStateNow(gameCode);
  else persistGameState(gameCode);

  return { success: true, previousState: currentState, newState: result.newState };
}

function canTransitionGameState(gameCode: string, eventType: string): boolean {
  const game = games[gameCode];
  return game ? canTransition(game.gameState, eventType) : false;
}

function getValidGameEvents(gameCode: string): string[] {
  const game = games[gameCode];
  return game ? getValidEvents(game.gameState) : [];
}

function resetGameForNewRound(gameCode: string, opts: { abortLiveRound?: boolean; caller?: string } = {}): boolean {
  const game = games[gameCode];
  if (!game) return false;

  const currentState = game.gameState;
  let transitionSuccess = false;

  if (currentState === 'finished') {
    const result = transition(currentState, 'RESET');
    transitionSuccess = result.success;
    if (result.success) game.gameState = result.newState;
  } else if (currentState === 'validating') {
    const result = transition(currentState, 'VALIDATION_COMPLETE');
    transitionSuccess = result.success;
    if (result.success) game.gameState = result.newState;
  } else if (currentState === 'waiting') {
    transitionSuccess = true;
  } else {
    // Defensive recovery: reset was called from a state with no defined
    // RESET/VALIDATION_COMPLETE edge (e.g. 'playing', 'countdown'). Force
    // back to 'waiting' so the room isn't wedged — but this bypasses the
    // state machine, so surface it loudly: reaching here means an upstream
    // path ended a round without going through 'finished'/'validating'.
    const note = `Reset from unexpected state '${currentState}' for ${gameCode} via ${opts.caller ?? 'unknown'} — forcing 'waiting' (state-machine bypassed)`;
    if (opts.abortLiveRound) logger.info('GAME_STATE', `Live round aborted for ${gameCode} from '${currentState}'`);
    else logger.warn('GAME_STATE', note);
    game.gameState = 'waiting';
    transitionSuccess = true;
  }

  scoreManager.resetScoresForNewRound(asBase<ScoreGameBase>(game));
  scoreManager.clearLeaderboardThrottle(gameCode);
  clearOpponentWordFeed(gameCode);
  clearPlayerFoundWords(gameCode);
  peerValidationManager.resetPeerValidation(asBase<PeerValidationGameBase>(game));
  readyStateManager.clearPlayersReadyForNextGame(asBase<ReadyStateGameBase>(game));

  if (currentState !== 'waiting') {
    presenceManager.restartAwayClocksAfterRound(game.users);
    game.waitingSince = Date.now();
  }

  // Clear all player reconnection timeouts to prevent orphaned timeouts
  // from removing players from the NEW game after reset
  for (const [username] of Object.entries(game.users)) {
    timerManager.clearTimer(`reconnect:${gameCode}:${username}`);
  }
  // Also clear host reconnection timeout
  timerManager.clearTimer(`hostReconnect:${gameCode}`);

  // Per-game state holders (rush tiles, round events, earthquake, hint, word
  // hunt) also clear on reset. Every one of them registered an `onGameReset`
  // handler that nothing had ever emitted, so their timers and maps only ever
  // got swept by `emitGameEnd` — leaving them live whenever a reset arrived
  // from a state that never reached `endGame` (see the defensive branch above).
  // This also runs THE per-round bot reset (botManager subscribes: stops bot
  // timers, zeroes score/combo/found words, drops per-round bot bookkeeping) —
  // unconditionally, for every mode. Bots are REUSED across rounds; a
  // mode-specific reset path is how blast bots once froze at 0 (pitfall 2).
  gameCleanupEmitter.emitGameReset(gameCode);

  game.earthquakeTriggered = false;
  game.letterGrid = null;
  game.minWordLength = undefined;
  game.lastActivity = Date.now();
  game.gameEndedAt = null;
  // Teacher live-controls clock state (classroom rooms). Unconditional, like
  // the round-scoped scoring flags below: a room reset while paused must start
  // its next round running.
  game.isPaused = false;
  game.pausedRemainingMs = null;
  game.timerEndTimestamp = null;
  game.timerLaunchedAt = null;
  game.timerElapsedOffsetMs = 0;
  game.wordHuntState = null;
  game.blastModeState = null;
  game.wheelRushState = null;
  game.crosswordMpState = null;
  game.wordTowerVersusState = null;
  game.wordcraftState = null;
  // ---- Round-scoped scoring state ----
  // These are all written behind a MODE branch at round start — the round-event
  // and rush-tile pair only for `classic` with 2+ players (gameStartHandler),
  // the versus match only for `word-tower`, `specialWords` from a best-effort
  // async pick that silently keeps the old list when it yields nothing — or, for
  // `fireRoundActive`, only by an earthquake timer that the game-end sweep
  // cancels. A round that ends mid-effect therefore leaves the flag set, and the
  // next round in a mode whose start path never re-initialises it scores against
  // last round's state: a permanent 2x fire multiplier, a lightning event that
  // never ended, rush bonuses on tile positions from a board that no longer
  // exists, and special words already marked `foundBy` so nobody can claim them.
  // The reset is unconditional so no mode can miss it.
  game.fireRoundActive = false;
  game.activeRoundEvent = null;
  game.roundEventSchedule = null;
  game.rushTiles = [];
  game.rushTilesActive = false;
  game.specialWords = [];
  game.goldenLetters = [];
  game.totalBoardWords = 0;
  // Results from the round that just finished. `endGame` flips gameState to
  // 'finished' BEFORE it computes the new payload, so a client reconnecting (or
  // firing its 15s `requestResults` watchdog) inside that window would be served
  // the PREVIOUS round's scores as terminal `validatedScores`/`validationComplete`.
  game.cachedResultsPayload = null;
  // Boost claims are PER GAME (the signed token is minted against a per-game
  // sessionId), and `calculateAndBroadcastFinalScores` re-applies whatever sits
  // in playerBoosts at the end of EVERY round. Left uncleared, one purchased
  // boost kept paying out for the whole life of the room — and, because the
  // startGame path keys its idempotency guard on the room's `gameCode`, the
  // stale entry also blocked a genuinely re-purchased boost from registering.
  game.playerBoosts = {};
  // firstFinderMap is cleared by scoreManager.resetScoresForNewRound above
  game.playerCombos = {};
  game.gameSessionId = (game.gameSessionId || 0) + 1;

  persistGameState(gameCode);
  return transitionSuccess;
}

// Cleanup
// Mirror connectionHandler.HOST_RECONNECTION_GRACE_PERIOD so the periodic
// empty-room sweep does not race-delete a room while its host is briefly
// backgrounded (Chrome tab away, phone locked) and the host-disconnect grace
// timer is still pending.
const EMPTY_ROOM_GRACE_MS = parseInt(process.env.HOST_RECONNECTION_GRACE_PERIOD || '300000');

function cleanupEmptyRooms(): number {
  const emptyRooms = gameQueryManager.getEmptyRooms(
    games as unknown as Record<string, QueryGameBase>,
    { gracePeriodMs: EMPTY_ROOM_GRACE_MS }
  );
  for (const code of emptyRooms) {
    logger.info('CLEANUP', `Removing empty room: ${code}`);
    deleteGame(code);
  }

  // Piggyback: clean stale auth connections whose games no longer exist
  const activeGameCodes = new Set(Object.keys(games));
  const staleAuthCleaned = userManager.cleanupStaleAuthConnections(activeGameCodes);
  if (staleAuthCleaned > 0) {
    logger.info('CLEANUP', `Removed ${staleAuthCleaned} stale auth user connections`);
  }

  return emptyRooms.length;
}

function cleanupStaleGames(maxAge = 30 * 60 * 1000, isConnected?: (gameCode: string, socketId: string) => boolean): number {
  const staleCodes = gameQueryManager.getStaleGameCodes(games as unknown as Record<string, QueryGameBase>, maxAge, isConnected);
  for (const code of staleCodes) {
    logger.info('CLEANUP', `Removing stale game: ${code}`);
    deleteGame(code);
  }
  return staleCodes.length;
}

function clearAllGames(): number {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('[gameStateManager] clearAllGames() can only be called in test environment');
  }
  const gameCodes = Object.keys(games);
  for (const code of gameCodes) deleteGame(code);
  return gameCodes.length;
}

// User Management Delegation
function addUserToGame(gameCode: string, username: string, socketId: string, options: AddUserOptions = {}): boolean {
  const result = userManager.addUserToGame(asBase<GameBase>(games[gameCode]), gameCode, username, socketId, options);
  if (result) persistGameState(gameCode);
  return result;
}

function removeUserFromGame(gameCode: string, username: string): void {
  userManager.removeUserFromGame(asBase<GameBase>(games[gameCode]), gameCode, username);
  persistGameState(gameCode);
}

function removeUserBySocketId(socketId: string): { gameCode: string; username: string } | null {
  return userManager.removeUserBySocketId(games as unknown as Record<string, GameBase>, socketId, removeUserFromGame);
}

const getGameBySocketId = userManager.getGameBySocketId;
const getUsernameBySocketId = userManager.getUsernameBySocketId;
const getSocketIdByUsername = userManager.getSocketIdByUsername;

function getUserBySocketId(socketId: string): GameState['users'][string] | null {
  const info = userManager.getUserBySocketId(games as unknown as Record<string, GameBase>, socketId);
  return info ? games[info.gameCode]?.users[info.username] || null : null;
}

function updateUserSocketId(gameCode: string, username: string, newSocketId: string, authContext: AuthContext | null = null): boolean {
  const result = userManager.updateUserSocketId(asBase<GameBase>(games[gameCode]), gameCode, username, newSocketId, authContext);
  if (result) persistGameState(gameCode);
  return result;
}

function updateUsernameMapping(gameCode: string, oldUsername: string, newUsername: string, socketId: string): void {
  userManager.updateUsernameMapping(gameCode, oldUsername, newUsername, socketId);
}

function getGameUsers(gameCode: string): Array<{ username: string; score?: number } & GameState['users'][string]> {
  const game = games[gameCode];
  return userManager.getGameUsers(asBase<GameBase>(game)).map(u => ({
    ...u,
    socketId: u.socketId,
    avatar: u.avatar || { emoji: '', color: '' },
    isHost: u.isHost,
    username: u.username,
    score: game?.playerScores?.[u.username] ?? 0,
  })) as Array<{ username: string; score?: number } & GameState['users'][string]>;
}

function isHost(socketId: string): boolean {
  return userManager.isHost(games as unknown as Record<string, GameBase>, socketId);
}

function updateHostSocketId(gameCode: string, newSocketId: string): void {
  userManager.updateHostSocketId(asBase<GameBase>(games[gameCode]), newSocketId);
  persistGameState(gameCode);
}

const getAuthUserConnection = userManager.getAuthUserConnection;
const setAuthUserConnection = (authUserId: string, info: { gameCode: string; username: string; socketId: string }): void => {
  userManager.setAuthUserConnection(authUserId, { ...info, isHost: false });
};
const removeAuthUserConnection = userManager.removeAuthUserConnection;

function clearSocketMappings(socketId: string): { gameCode: string | null; username: string | null } {
  const result = userManager.clearSocketMappings(socketId);
  return { gameCode: result?.gameCode ?? null, username: result?.username ?? null };
}

const clearSocketMappingsForLeave = userManager.clearSocketMappingsForLeave;

const bindSocketToGame = userManager.bindSocketToGame;
const unbindSocketFromGame = userManager.unbindSocketFromGame;

// Host Management Delegation
const getNextEligibleHost = (gameCode: string, exclude?: string | string[]): string | null =>
  hostManager.getNextEligibleHost(asBase<HostGameBase>(games[gameCode]), exclude);

function transferHost(gameCode: string, newHostUsername: string, mayBeAway = false): TransferHostResult {
  const result = hostManager.transferHost(asBase<HostGameBase>(games[gameCode]), newHostUsername, mayBeAway);
  // Audit T10 (2026-05-10): use immediate-persist (not debounced 1s) so a
  // crash within the window doesn't leave Redis pointing at the old host.
  // Fire-and-forget — caller flow is sync; persistence error is logged
  // inside doPersistNow without blocking the broadcast.
  if (result.success) {
    persistGameStateNow(gameCode).catch(() => {
      // Already logged inside persistGameStateNow; swallow to avoid
      // unhandled-rejection on the sync caller path.
    });
  }
  return result;
}

// Score Management Delegation
function addPlayerWord(gameCode: string, username: string, word: string, options: AddWordOptions = {}): void {
  scoreManager.addPlayerWord(asBase<ScoreGameBase>(games[gameCode]), username, word, options);
  persistGameState(gameCode);
}

const getFirstFinder = (gameCode: string, word: string, currentUsername: string) =>
  scoreManager.getFirstFinder(asBase<ScoreGameBase>(games[gameCode]), word, currentUsername);

const recordFirstFinder = (gameCode: string, word: string, username: string, avatar?: { customAvatar?: import('@/shared/types/customAvatar').CustomAvatarConfig }): boolean =>
  scoreManager.recordFirstFinder(asBase<ScoreGameBase>(games[gameCode]), word, username, avatar);

const isFirstFinder = (gameCode: string, word: string, username: string): boolean =>
  scoreManager.isFirstFinder(asBase<ScoreGameBase>(games[gameCode]), word, username);

const playerHasWord = (gameCode: string, username: string, word: string): boolean =>
  scoreManager.playerHasWord(asBase<ScoreGameBase>(games[gameCode]), username, word);

function updatePlayerScore(gameCode: string, username: string, score: number, isDelta = false): void {
  scoreManager.updatePlayerScore(asBase<ScoreGameBase>(games[gameCode]), username, score, isDelta);
  notifyRivalScore(gameCode, games[gameCode], username);
  persistGameState(gameCode);
}

function addPlayerEventBonus(gameCode: string, username: string, amount: number): void {
  scoreManager.addPlayerEventBonus(asBase<ScoreGameBase>(games[gameCode]), username, amount);
  persistGameState(gameCode);
}

const getLeaderboard = (gameCode: string): LeaderboardPlayer[] =>
  scoreManager.getLeaderboard(asBase<ScoreGameBase>(games[gameCode]));

const getLeaderboardThrottled = (gameCode: string, broadcastFn: (lb: LeaderboardPlayer[]) => void, throttleMs = 500): void =>
  scoreManager.getLeaderboardThrottled(asBase<ScoreGameBase>(games[gameCode]), gameCode, broadcastFn, throttleMs);

// Presence Management Delegation
const updateUserPresence = (gameCode: string, username: string, presenceData: PresenceData | null) =>
  presenceManager.updateUserPresence(asBase<PresenceGameBase>(games[gameCode]), username, presenceData);

const updateUserHeartbeat = (gameCode: string, username: string, hidden = false) =>
  presenceManager.updateUserHeartbeat(asBase<PresenceGameBase>(games[gameCode]), username, hidden);

const checkUserConnectionHealth = (gameCode: string, username: string) =>
  presenceManager.checkUserConnectionHealth(asBase<PresenceGameBase>(games[gameCode]), username);

const markUserActivity = (gameCode: string, username: string): void =>
  presenceManager.markUserActivity(asBase<PresenceGameBase>(games[gameCode]), username);

const getPresenceConfig = presenceManager.getPresenceConfig;

const markHostActive = (gameCode: string): void =>
  presenceManager.markHostActive(asBase<PresenceGameBase>(games[gameCode]));

const reactivateHost = (gameCode: string): boolean =>
  presenceManager.reactivateHost(asBase<PresenceGameBase>(games[gameCode]));

// Peer Validation Delegation
const trackAiApprovedWord = (gameCode: string, word: string, submitter: string, score: number, confidence: number): void =>
  peerValidationManager.trackAiApprovedWord(asBase<PeerValidationGameBase>(games[gameCode]), word, submitter, score, confidence);

const trackBotWord = (gameCode: string, word: string, botUsername: string, score: number): void =>
  peerValidationManager.trackBotWord(asBase<PeerValidationGameBase>(games[gameCode]), word, botUsername, score);

const selectWordForPeerValidation = (gameCode: string) =>
  peerValidationManager.selectWordForPeerValidation(asBase<PeerValidationGameBase>(games[gameCode]));

const recordPeerValidationVote = (gameCode: string, username: string, isValid: boolean) =>
  peerValidationManager.recordPeerValidationVote(asBase<PeerValidationGameBase>(games[gameCode]), username, isValid);

const getPeerValidationWord = (gameCode: string) =>
  peerValidationManager.getPeerValidationWord(asBase<PeerValidationGameBase>(games[gameCode]));

function removePeerRejectedWordScore(gameCode: string, word: string, submitter: string): number {
  const removed = peerValidationManager.removePeerRejectedWordScore(asBase<PeerValidationGameBase>(games[gameCode]), word, submitter);
  notifyRivalScore(gameCode, games[gameCode], submitter);
  return removed;
}

// Spectator Management Delegation
function addSpectatorToGame(gameCode: string, username: string, socketId: string, options: SpectatorOptions = {}): void {
  spectatorManager.addSpectatorToGame(asBase<SpectatorGameBase>(games[gameCode]), username, socketId, options);
  persistGameState(gameCode);
  markActiveRoomsDirty();
}

function removeSpectatorFromGame(gameCode: string, username: string): void {
  spectatorManager.removeSpectatorFromGame(asBase<SpectatorGameBase>(games[gameCode]), username);
  persistGameState(gameCode);
  markActiveRoomsDirty();
}

const getGameSpectators = (gameCode: string) =>
  spectatorManager.getGameSpectators(asBase<SpectatorGameBase>(games[gameCode]));

const getPublicSpectators = (gameCode: string) =>
  spectatorManager.getPublicSpectators(asBase<SpectatorGameBase>(games[gameCode]));

function upgradeSpectatorToPlayer(gameCode: string, username: string): boolean {
  const game = games[gameCode];
  if (game && game.gameState !== 'waiting') {
    return false;
  }
  const result = spectatorManager.upgradeSpectatorToPlayer(asBase<SpectatorGameBase>(game), username, MAX_PLAYERS_PER_ROOM);
  if (result) {
    // Without the socket mapping the host cannot remove them, and their own taps reach no seat.
    userManager.updateUserSocketId(asBase<GameBase>(game), gameCode, username, game.users[username].socketId);
    persistGameState(gameCode);
  }
  return result;
}

const isSpectator = (gameCode: string, username: string): boolean =>
  spectatorManager.isSpectator(asBase<SpectatorGameBase>(games[gameCode]), username);

// Ready State Delegation
function markPlayerReadyForNextGame(gameCode: string, username: string) {
  const result = readyStateManager.markPlayerReadyForNextGame(asBase<ReadyStateGameBase>(games[gameCode]), username);
  if (result) persistGameState(gameCode);
  return result;
}

const getPlayersReadyCount = (gameCode: string) =>
  readyStateManager.getPlayersReadyCount(asBase<ReadyStateGameBase>(games[gameCode]));

const isPlayerReadyForNextGame = (gameCode: string, username: string): boolean =>
  readyStateManager.isPlayerReadyForNextGame(asBase<ReadyStateGameBase>(games[gameCode]), username);

function clearPlayersReadyForNextGame(gameCode: string): void {
  readyStateManager.clearPlayersReadyForNextGame(asBase<ReadyStateGameBase>(games[gameCode]));
  persistGameState(gameCode);
}

function unmarkPlayerReady(gameCode: string, username: string): void {
  readyStateManager.removePlayerFromReadyList(asBase<ReadyStateGameBase>(games[gameCode]), username);
}

// Game Queries Delegation
const getAllGames = () => gameQueryManager.getAllGames(games as unknown as Record<string, QueryGameBase>);
const getDetailedGames = () => gameQueryManager.getDetailedGames(games as unknown as Record<string, QueryGameBase>);
function getActiveRooms(): ReturnType<typeof gameQueryManager.getActiveRooms> {
  if (!activeRoomsCacheDirty && activeRoomsCache !== null) {
    return activeRoomsCache;
  }
  activeRoomsCache = gameQueryManager.getActiveRooms(games as unknown as Record<string, QueryGameBase>);
  activeRoomsCacheDirty = false;
  return activeRoomsCache;
}
const getEmptyRooms = (): string[] => gameQueryManager.getEmptyRooms(games as unknown as Record<string, QueryGameBase>);
const isRoomEmpty = (gameCode: string): boolean => gameQueryManager.isRoomEmpty(asBase<QueryGameBase>(games[gameCode]));
const getTournamentIdFromGame = (gameCode: string): string | null => gameQueryManager.getTournamentIdFromGame(asBase<QueryGameBase>(games[gameCode]));

function setTournamentIdForGame(gameCode: string, tournamentId: string | null): boolean {
  const result = gameQueryManager.setTournamentIdForGame(asBase<QueryGameBase>(games[gameCode]), tournamentId);
  if (result) persistGameState(gameCode);
  return result;
}

// Cache invalidation lifecycle
async function initCacheInvalidation(): Promise<void> {
  if (!REDIS_PRIMARY) return;
  await startCacheInvalidationListener((gameCode) => {
    gameCache.delete(gameCode);
    logger.debug('CACHE_INVALIDATION', `Evicted ${gameCode} from local LRU cache`);
  });
}

async function shutdownCacheInvalidation(): Promise<void> {
  await stopCacheInvalidationListener();
}

// Exports
export {
  createGame, getGame, getGameAsync, updateGame, deleteGame, gameExists, getGameCount, getAllGameCodes, forEachGame,
  addUserToGame, removeUserFromGame, removeUserBySocketId, getGameBySocketId, getUsernameBySocketId,
  getSocketIdByUsername, getUserBySocketId, updateUserSocketId, updateUsernameMapping, getGameUsers,
  bindSocketToGame, unbindSocketFromGame,
  addSpectatorToGame, removeSpectatorFromGame, getGameSpectators, getPublicSpectators, upgradeSpectatorToPlayer, isSpectator,
  markPlayerReadyForNextGame, getPlayersReadyCount, isPlayerReadyForNextGame, clearPlayersReadyForNextGame, unmarkPlayerReady,
  getAllGames, getDetailedGames, getActiveRooms, getEmptyRooms, isRoomEmpty, cleanupEmptyRooms,
  isHost, updateHostSocketId, getNextEligibleHost, transferHost,
  transitionGameState, canTransitionGameState, getValidGameEvents, resetGameForNewRound,
  addPlayerWord, playerHasWord, updatePlayerScore, addPlayerEventBonus, getLeaderboard, getLeaderboardThrottled,
  getFirstFinder, recordFirstFinder, isFirstFinder,
  trackAiApprovedWord, trackBotWord, selectWordForPeerValidation, recordPeerValidationVote, getPeerValidationWord, removePeerRejectedWordScore,
  cleanupStaleGames, clearAllGames,
  updateUserPresence, updateUserHeartbeat, markUserActivity, getPresenceConfig, checkUserConnectionHealth, markHostActive, reactivateHost,
  getAuthUserConnection, setAuthUserConnection, removeAuthUserConnection, clearSocketMappings, clearSocketMappingsForLeave,
  getTournamentIdFromGame, setTournamentIdForGame,
  persistGameState, persistGameStateNow, restoreGameFromRedis, restoreAllGamesFromRedis, refreshRestoredGameFromRedis, getAllGameCodesFromRedis,
  initCacheInvalidation, shutdownCacheInvalidation
};

// Default export for tests and legacy CommonJS-style imports
const gameStateManager = {
  createGame, getGame, getGameAsync, updateGame, deleteGame, gameExists, getGameCount, getAllGameCodes, forEachGame,
  addUserToGame, removeUserFromGame, removeUserBySocketId, getGameBySocketId, getUsernameBySocketId,
  getSocketIdByUsername, getUserBySocketId, updateUserSocketId, updateUsernameMapping, getGameUsers,
  bindSocketToGame, unbindSocketFromGame,
  addSpectatorToGame, removeSpectatorFromGame, getGameSpectators, getPublicSpectators, upgradeSpectatorToPlayer, isSpectator,
  markPlayerReadyForNextGame, getPlayersReadyCount, isPlayerReadyForNextGame, clearPlayersReadyForNextGame, unmarkPlayerReady,
  getAllGames, getDetailedGames, getActiveRooms, getEmptyRooms, isRoomEmpty, cleanupEmptyRooms,
  isHost, updateHostSocketId, getNextEligibleHost, transferHost,
  transitionGameState, canTransitionGameState, getValidGameEvents, resetGameForNewRound,
  addPlayerWord, playerHasWord, updatePlayerScore, addPlayerEventBonus, getLeaderboard, getLeaderboardThrottled,
  getFirstFinder, recordFirstFinder, isFirstFinder,
  trackAiApprovedWord, trackBotWord, selectWordForPeerValidation, recordPeerValidationVote, getPeerValidationWord, removePeerRejectedWordScore,
  cleanupStaleGames, clearAllGames,
  updateUserPresence, updateUserHeartbeat, markUserActivity, getPresenceConfig, checkUserConnectionHealth, markHostActive, reactivateHost,
  getAuthUserConnection, setAuthUserConnection, removeAuthUserConnection, clearSocketMappings, clearSocketMappingsForLeave,
  getTournamentIdFromGame, setTournamentIdForGame,
  persistGameState, persistGameStateNow, restoreGameFromRedis, restoreAllGamesFromRedis, refreshRestoredGameFromRedis, getAllGameCodesFromRedis,
  initCacheInvalidation, shutdownCacheInvalidation
};
export default gameStateManager;

// Read-only room lookup for the Next route bundle (its own module copy has no games); the socket process sets it first.
(globalThis as typeof globalThis & { __lcGameLookup?: typeof getGame }).__lcGameLookup ??= getGame;

// Expose game query helpers on globalThis so integration tests can access
// the same module instance used by handlers (avoids Vitest dual-specifier issues).
// Test-only: the full helper set. Production gets only the read-only __lcGameLookup above.
if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
  (globalThis as any).__gameStateManager = { gameExists, getGame, clearAllGames };
}
