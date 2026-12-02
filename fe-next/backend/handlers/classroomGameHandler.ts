/**
 * Classroom Game Socket.IO Handler
 *
 * Handles Socket.IO events for classroom-scoped multiplayer games.
 * Teachers create games, students receive notifications and join.
 */

import { loadStudyCards } from '../modules/classroomStudyCards.js';
import { z } from 'zod';
import type { Server, Socket } from 'socket.io';
import {
  createClassroomGame,
  getClassroomGame,
  getActiveClassroomGames,
  addPlayerToClassroomGame,
  removePlayerFromClassroomGame,
  updateClassroomGameStatus,
  type CreateClassroomGameData,
} from '../modules/classroomGameManager.js';
import { isClassroomSessionEnded } from '../modules/classroomGameSessionState.js';
import { bindSocketToGame, gameExists, getGameUsers } from '../modules/gameStateManager.js';
import { getGameRoom } from '../utils/socketHelpers.js';
import {
  resolveClassroomTeacher,
  resolveClassroomRole,
  resolveClassroomName,
} from '../modules/supabase/classroomMembership.js';
import { resolveCreatedRoomLanguage } from '../modules/classroomRoomLanguage.js';
import { ensureJoinableClassroomGame } from './classroomGameJoinGate.js';
import { broadcastClassroomRoster, registerClassroomRosterRequest } from './classroomRosterBroadcast.js';
import { registerClassroomRecoveryHandlers } from './classroomGameRecovery.js';
import { registerClassroomLobbyLockHandlers } from './classroomLobbyLockHandler.js';
import { isRecordJoinLockedOut, ROOM_LOCKED } from '../modules/classroomLobbyLock.js';
import { registerClassroomGameModeHandlers } from './classroomGameModeHandler.js';
import { registerClassroomReteachHandlers } from './classroomReteachHandler.js';
import { getAuthUserId, classroomIdentityRefusal, refuseUnidentified } from './classroomSocketAuth.js';
import { cleanClassroomSeatName } from './classroomSeatName.js';
import { persistLiveRoomState, getPersistedLiveRoomState } from '../modules/classroomLiveRoomPersistence.js';
import { getSupabase } from '../modules/supabase/client.js';
import { bumpTeacherLastSeen } from './bumpTeacherLastSeen.js';
import { markTeacherRoomOpened } from '../modules/supabase/teacherActivation.js';
import { checkRateLimit } from '../utils/rateLimiter.js';
import { validatePayload, gameCodeSchema, usernameSchema } from '../utils/socketValidation.js';
import type { PracticeFocusSetting } from '@/lib/education/vocabFocus';
import type { ClassroomTwistId } from '@/shared/types/classroomBoss';
import logger from '../utils/logger.js';
import { createClassroomGameSchema, startClassroomGameSchema, getActiveGamesSchema, joinClassroomGameSchema, leaveClassroomGameSchema } from './classroomGameSchemas.js';
import { refuseClassroomJoin } from './classroomJoinRefusal.js';
import { resolveBossForTeacher } from '../services/classroomBoss/bossEntitlement.js';
import { captureLiveRoundStarted } from '../utils/eduLiveEvents';
import { EDU_MAX_ROUND_SEC } from '@/shared/constants/lessonScoring';
import { capQuizToRound } from '@/shared/types/vocabQuiz';

/**
 * Register classroom game socket event handlers
 */
export function registerClassroomGameHandlers(io: Server, socket: Socket): void {
  registerClassroomRecoveryHandlers(socket);
  registerClassroomLobbyLockHandlers(io, socket);
  registerClassroomRosterRequest(socket);
  /**
   * Create a new classroom game
   * Broadcasts notification to all students in the classroom
   */
  socket.on('createClassroomGame', async (data: unknown) => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }

    // Validate payload
    const validation = createClassroomGameSchema.safeParse(data);
    if (!validation.success) {
      socket.emit('classroomGameError', { error: `Invalid payload: ${validation.error.issues[0]?.message}`, code: 'INVALID_PAYLOAD' });
      return;
    }
    // Type assertion needed because gameCodeSchema/usernameSchema use compiled || fallback pattern
    const payload = validation.data as {
      classroomId: string; teacherId: string; teacherName: string; gameCode: string;
      lessonIds?: string[]; lessonNames?: string[]; vocabularyWords?: string[]; language?: string;
      settings?: {
        timerMinutes?: number; boardSize?: 'small' | 'medium' | 'large'; allowLateJoin?: boolean;
        gameMode?: 'classic' | 'blast' | 'word-hunt' | 'wheel-rush' | 'vocab-quiz' | 'wordcraft' | 'crossword'; targetWord?: string;
        vocabQuizVariant?: 'classic' | 'boss'; classroomBossId?: ClassroomTwistId;
        vocabQuizFocus?: PracticeFocusSetting;
        vocabQuizQuestionCount?: number; vocabQuizSeconds?: number;
        treasureChestsEnabled?: boolean;
        playStyle?: 'ffa' | 'teams'; teamCount?: number;
        accessibility?: { largeText?: boolean; audioCues?: boolean; participationPoints?: boolean };
        economy?: { wrongAnswerCost?: boolean; powerUps?: boolean };
        rivalry?: boolean; rehearsal?: boolean;
      };
    };

    // Auth check: teacherId MUST match authenticated user (mandatory, not optional)
    const authUserId = getAuthUserId(socket);
    if (!authUserId) {
      refuseUnidentified(socket, 'createClassroomGame', { gameCode: payload.gameCode });
      return;
    }
    if (authUserId !== payload.teacherId) {
      socket.emit('classroomGameError', { error: 'Teacher ID does not match authenticated user', code: 'USER_ID_MISMATCH' });
      return;
    }

    // F-08: Verify this user actually teaches this classroom (not just claims to).
    // Without this, a teacher could create games on any classroomId they know.
    const teacherCheck = await resolveClassroomTeacher(payload.teacherId, payload.classroomId);
    if (teacherCheck === 'unavailable') {
      // OUR fault, not hers. Telling a teacher she does not own her own class
      // because the server lost its database is both wrong and unfixable by her.
      logger.error(
        'CLASSROOM_GAME',
        `Teacher check unavailable for ${payload.teacherId} on ${payload.classroomId} — refusing without blaming the user`
      );
      socket.emit('classroomGameError', { error: 'education.errors.serverUnavailable', code: 'LOOKUP_UNAVAILABLE' });
      return;
    }
    if (teacherCheck === 'no') {
      socket.emit('classroomGameError', { error: 'You are not the teacher of this classroom', code: 'NOT_TEACHER' });
      return;
    }

    const existingClassroomGame = await getClassroomGame(payload.gameCode);
    if (existingClassroomGame && isClassroomSessionEnded(existingClassroomGame)) {
      logger.info('CLASSROOM_GAME', `Refused createClassroomGame on ended code ${payload.gameCode}`);
      socket.emit('classroomGameError', {
        error: 'This game has ended. Start a new game for a fresh code.',
        code: 'GAME_ENDED',
      });
      return;
    }

    try {
      // Build game data with settings (including gameMode, default to 'classic')
      const classroomBossId = (payload.settings?.gameMode ?? 'classic') === 'classic'
        ? await resolveBossForTeacher(payload.teacherId, payload.settings?.classroomBossId)
        : undefined;
      const gameData: CreateClassroomGameData = {
        gameCode: payload.gameCode,
        classroomId: payload.classroomId,
        teacherId: payload.teacherId,
        teacherName: payload.teacherName,
        lessonIds: payload.lessonIds || [],
        lessonNames: payload.lessonNames || [],
        vocabularyWords: payload.vocabularyWords || [],
        language: await resolveCreatedRoomLanguage(payload.classroomId, payload.language, payload.vocabularyWords),
        studyCards: await loadStudyCards(payload.lessonIds || [], payload.vocabularyWords || [], payload.gameCode),
        settings: {
          timerMinutes: payload.settings?.timerMinutes,
          boardSize: payload.settings?.boardSize,
          allowLateJoin: payload.settings?.allowLateJoin,
          gameMode: payload.settings?.gameMode || 'classic',
          targetWord: payload.settings?.targetWord,
          vocabQuizFocus: payload.settings?.vocabQuizFocus,
          vocabQuizQuestionCount: payload.settings?.vocabQuizQuestionCount,
          vocabQuizSeconds: payload.settings?.vocabQuizSeconds,
          vocabQuizVariant: payload.settings?.gameMode === 'vocab-quiz' ? payload.settings?.vocabQuizVariant : undefined,
          classroomBossId,
          treasureChestsEnabled: payload.settings?.treasureChestsEnabled ?? true,
          playStyle: payload.settings?.playStyle,
          teamCount: payload.settings?.teamCount,
          accessibility: payload.settings?.accessibility,
          economy: payload.settings?.economy,
          rivalry: payload.settings?.rivalry,
          ...(payload.settings?.rehearsal ? { rehearsal: true } : {}),
        },
      };

      const s = gameData.settings;
      if (s.timerMinutes) s.timerMinutes = Math.min(s.timerMinutes, EDU_MAX_ROUND_SEC / 60);
      if (s.vocabQuizQuestionCount && s.vocabQuizSeconds) {
        const quiz = capQuizToRound(s.vocabQuizQuestionCount, s.vocabQuizSeconds);
        s.vocabQuizQuestionCount = quiz.questionCount;
        s.vocabQuizSeconds = quiz.secondsPerQuestion;
      }

      // Create the game in Redis
      await createClassroomGame(gameData);
      // Persist minimal room state to Postgres for dead-room recovery across restarts
      void persistLiveRoomState({
        roomCode: payload.gameCode,
        classroomId: payload.classroomId,
        teacherId: payload.teacherId,
        hostIdentity: {
          userId: payload.teacherId,
          username: payload.teacherName,
          socketId: socket.id,
        },
        roster: [],
        gameConfig: {
          language: gameData.language,
          gameMode: gameData.settings.gameMode,
          settings: gameData.settings,
        },
        lessonWords: payload.vocabularyWords || [],
        currentPhase: 'waiting',
      });
      // A created room is not a taught round: this stamps room_opened only.
      // live_started is stamped in recordClassroomRound when the first real
      // (2+ player) round completes.
      void markTeacherRoomOpened(payload.teacherId);

      // Join classroom room for notifications and game room for live lobby roster
      socket.join(`classroom:${payload.classroomId}`);
      socket.join(getGameRoom(payload.gameCode));

      // Broadcast to classroom that a game has been created. The classroom name
      // is resolved server-side and travels WITH the game, so the banner that
      // pops up live is labelled the same way as the one the poll produces.
      const createdClassroomName = await resolveClassroomName(payload.classroomId);
      io.to(`classroom:${payload.classroomId}`).emit('classroomGameCreated', {
        gameCode: payload.gameCode,
        classroomId: payload.classroomId,
        classroomName: createdClassroomName,
        teacherName: payload.teacherName,
        lessonNames: payload.lessonNames,
        ...(payload.settings?.rehearsal ? { rehearsal: true } : {}),
      });

      // Confirm creation to teacher
      socket.emit('classroomGameCreated', {
        success: true,
        gameCode: payload.gameCode,
      });

      logger.info(
        'CLASSROOM_GAME',
        `Teacher ${payload.teacherId} created game ${payload.gameCode} for classroom ${payload.classroomId}`
      );
    } catch (error) {
      logger.error('CLASSROOM_GAME', `Failed to create classroom game: ${error}`);
      socket.emit('classroomGameError', {
        error: 'Failed to create classroom game',
        code: 'CREATE_FAILED',
      });
    }
  });

  /**
   * Get active classroom games for a classroom
   */
  socket.on('getActiveClassroomGames', async (data: unknown) => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }

    // Validate payload
    const gamesValidation = validatePayload(getActiveGamesSchema, data);
    if (!gamesValidation.success) {
      socket.emit('classroomGameError', { error: `Invalid payload: ${gamesValidation.error}`, code: 'INVALID_PAYLOAD' });
      return;
    }
    const gamesPayload = gamesValidation.data as z.infer<typeof getActiveGamesSchema>;

    // F-12: Require authentication + classroom membership before revealing
    // active games or subscribing the socket to classroom broadcasts.
    const gamesAuthUserId = getAuthUserId(socket);
    if (!gamesAuthUserId) {
      refuseUnidentified(socket, 'getActiveClassroomGames');
      return;
    }
    const gamesRoleResult = await resolveClassroomRole(gamesAuthUserId, gamesPayload.classroomId);
    if (gamesRoleResult.status === 'unavailable') {
      logger.error('CLASSROOM_GAME', `Membership lookup unavailable for ${gamesAuthUserId} on ${gamesPayload.classroomId}`);
      socket.emit('classroomGameError', { error: 'education.errors.serverUnavailable', code: 'LOOKUP_UNAVAILABLE' });
      return;
    }
    if (!gamesRoleResult.role) {
      socket.emit('classroomGameError', { error: 'You are not a member of this classroom', code: 'NOT_A_MEMBER' });
      return;
    }

    try {
      const games = await getActiveClassroomGames(gamesPayload.classroomId);

      // The set is an index, not a proof of ownership — only the game record
      // says which classroom a game belongs to. Re-check it here so a stale or
      // mis-written index entry cannot put another class's game, and another
      // class's lesson names, in front of this student.
      const scoped = games
        .filter((g) => g.classroomId === gamesPayload.classroomId)
        .map((g) => ({ ...g, roomOpen: gameExists(g.gameCode) }));

      // Join classroom room to receive future notifications
      socket.join(`classroom:${gamesPayload.classroomId}`);

      // Resolve the classroom's name here, once, rather than leaving the client
      // to look it up: a teacher may legitimately run one lesson across several
      // of her classes, so the lesson name cannot identify the class and the
      // banner has to say which class the game is for.
      const classroomName = scoped.length
        ? await resolveClassroomName(gamesPayload.classroomId)
        : null;

      // Say WHICH classroom this answers for. Without it the client cannot tell
      // one classroom's reply from another's — it just wrote whatever arrived
      // into whatever it happened to be showing (recurring pitfall class 3).
      socket.emit('activeClassroomGames', {
        classroomId: gamesPayload.classroomId,
        classroomName,
        games: classroomName
          ? scoped.map((g) => ({ ...g, classroomName }))
          : scoped,
      });
    } catch (error) {
      logger.error('CLASSROOM_GAME', `Failed to get active games: ${error}`);
      socket.emit('classroomGameError', {
        error: 'Failed to get active games',
        code: 'LIST_FAILED',
      });
    }
  });

  /**
   * Join a classroom game
   */
  socket.on('joinClassroomGame', async (data: unknown) => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }

    // Validate payload
    const joinValidation = validatePayload(joinClassroomGameSchema, data);
    if (!joinValidation.success) {
      socket.emit('classroomGameError', { error: `Invalid payload: ${joinValidation.error}`, code: 'INVALID_PAYLOAD' });
      return;
    }
    const joinPayload = joinValidation.data as { gameCode: string; userId: string; username: string };

    // Auth check: authentication required, userId must match authenticated user
    const joinAuthUserId = getAuthUserId(socket);
    if (!joinAuthUserId) {
      refuseClassroomJoin(socket, joinPayload.gameCode, classroomIdentityRefusal(socket).code, classroomIdentityRefusal(socket), null);
      return;
    }
    if (joinAuthUserId !== joinPayload.userId) {
      refuseClassroomJoin(socket, joinPayload.gameCode, 'USER_ID_MISMATCH', { error: 'User ID does not match authenticated user' }, null);
      return;
    }

    // Unknown code and ended code, rejected identically and before any
    // membership probe — see `classroomGameJoinGate`.
    const existingGame = await getClassroomGame(joinPayload.gameCode);
    if (!ensureJoinableClassroomGame(socket, existingGame, joinPayload.gameCode)) return;

    const joinRoleResult = await resolveClassroomRole(joinAuthUserId, existingGame.classroomId);
    if (joinRoleResult.status === 'unavailable') {
      // A whole class told "you are not a member" because the server is broken
      // is the worst version of this — they cannot act on it, and it looks
      // like the teacher set the room up wrong.
      logger.error('CLASSROOM_GAME', `Membership lookup unavailable for ${joinAuthUserId} joining ${existingGame.gameCode}`);
      refuseClassroomJoin(socket, joinPayload.gameCode, 'LOOKUP_UNAVAILABLE', { error: 'education.errors.serverUnavailable', code: 'LOOKUP_UNAVAILABLE' }, existingGame.classroomId);
      return;
    }
    if (!joinRoleResult.role) {
      refuseClassroomJoin(socket, joinPayload.gameCode, 'NOT_A_MEMBER', { error: 'You are not a member of this classroom' }, existingGame.classroomId);
      return;
    }

    if (isRecordJoinLockedOut(existingGame, joinAuthUserId, getGameUsers(joinPayload.gameCode) ?? [])) {
      refuseClassroomJoin(socket, joinPayload.gameCode, ROOM_LOCKED, { error: 'education.student.join.roomLocked.title' }, existingGame.classroomId);
      return;
    }

    const seated = Object.fromEntries((existingGame.players ?? []).map((p) => [p.username, { authUserId: p.userId }]));
    joinPayload.username = cleanClassroomSeatName(seated, joinPayload.username, { authUserId: joinAuthUserId }, existingGame.language ?? 'en');
    try {
      await addPlayerToClassroomGame(joinPayload.gameCode, {
        userId: joinPayload.userId,
        username: joinPayload.username,
        socketId: socket.id,
      });

      // Bind the socket to the gameCode so that quiz recovery (requestState)
      // can find the quiz session. This handles the reconnect case where a
      // student's socket gets a new ID after a browser refresh. See pitfall
      // class 3 (asymmetric paths): initial join must bind the socket,
      // reconnect must rebind, and both must go through this same path.
      bindSocketToGame(socket.id, joinPayload.gameCode);

      // Update roster in persisted DB state for dead-room recovery
      void (async () => {
        try {
          const current = await getPersistedLiveRoomState(joinPayload.gameCode);
          if (current) {
            const roster = current.roster || [];
            if (!roster.some((p) => p.userId === joinPayload.userId)) {
              roster.push({
                userId: joinPayload.userId,
                username: joinPayload.username,
                socketId: socket.id,
              });
              current.roster = roster;
              await persistLiveRoomState(current);
            }
          }
        } catch (err) {
          logger.warn('CLASSROOM_GAME', `Failed to update roster in persisted room: ${err}`);
        }
      })();

      // Get updated game state
      const game = await getClassroomGame(joinPayload.gameCode);

      // Notify all players in the game
      if (game) {
        io.to(`classroom:${game.classroomId}`).emit('classroomGamePlayerJoined', {
          gameCode: joinPayload.gameCode,
          username: joinPayload.username,
          playerCount: game.players.length,
        });
        // The lobby headline counts the joined roster (not just live sockets):
        // a student who joins and then drops wifi must stay on the wall.
        broadcastClassroomRoster(io, joinPayload.gameCode);
      }

      socket.emit('joinedClassroomGame', {
        success: true,
        gameCode: joinPayload.gameCode,
      });

      logger.info('CLASSROOM_GAME', `Player ${joinPayload.username} joined game ${joinPayload.gameCode}`);
    } catch (error) {
      logger.error('CLASSROOM_GAME', `Failed to join game: ${error}`);
      refuseClassroomJoin(socket, joinPayload.gameCode, 'JOIN_THREW', { error: 'Failed to join game' }, existingGame.classroomId);
    }
  });

  /**
   * Leave a classroom game
   */
  socket.on('leaveClassroomGame', async (data: unknown) => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }

    // Validate payload
    const leaveValidation = validatePayload(leaveClassroomGameSchema, data);
    if (!leaveValidation.success) {
      socket.emit('classroomGameError', { error: `Invalid payload: ${leaveValidation.error}`, code: 'INVALID_PAYLOAD' });
      return;
    }
    const leavePayload = leaveValidation.data as { gameCode: string; userId: string };

    // Auth check: authentication required, and userId must match authenticated user
    const leaveAuthUserId = getAuthUserId(socket);
    if (!leaveAuthUserId) {
      refuseUnidentified(socket, 'leaveClassroomGame', { gameCode: leavePayload.gameCode });
      return;
    }
    if (leaveAuthUserId !== leavePayload.userId) {
      socket.emit('classroomGameError', { error: 'User ID does not match authenticated user', code: 'USER_ID_MISMATCH' });
      return;
    }

    try {
      await removePlayerFromClassroomGame(leavePayload.gameCode, leavePayload.userId);
      // A deliberate leave removes the student from the joined roster too, so
      // the lobby headline can stop counting them.
      broadcastClassroomRoster(io, leavePayload.gameCode);
      void (async () => {
        try {
          const current = await getPersistedLiveRoomState(leavePayload.gameCode);
          if (current && current.roster) {
            current.roster = current.roster.filter((p) => p.userId !== leavePayload.userId);
            await persistLiveRoomState(current);
          }
        } catch (err) {
          logger.warn('CLASSROOM_GAME', `Failed to update roster on leave in persisted room: ${err}`);
        }
      })();
      logger.info('CLASSROOM_GAME', `Player ${leavePayload.userId} left game ${leavePayload.gameCode}`);
    } catch (error) {
      logger.error('CLASSROOM_GAME', `Failed to leave game: ${error}`);
    }
  });

  /**
   * S2.7: Start a classroom game (teacher only)
   * Validates teacher auth, updates status, emits start event to all players
   */
  socket.on('startClassroomGame', async (data: unknown) => {
    if (!checkRateLimit(socket.id)) {
      socket.emit('rateLimited');
      return;
    }

    const validation = startClassroomGameSchema.safeParse(data);
    if (!validation.success) {
      socket.emit('classroomGameError', { error: `Invalid payload: ${validation.error.issues[0]?.message}`, code: 'INVALID_PAYLOAD' });
      return;
    }
    const payload = validation.data as { gameCode: string; playerScores?: Array<{ userId: string; score: number; wordsFound?: string[] }> };

    const authUserId = getAuthUserId(socket);
    if (!authUserId) {
      refuseUnidentified(socket, 'startClassroomGame', { gameCode: payload.gameCode });
      return;
    }

    try {
      const game = await getClassroomGame(payload.gameCode);
      if (!game) {
        socket.emit('classroomGameError', { error: 'Game not found', code: 'GAME_NOT_FOUND' });
        return;
      }

      if (authUserId !== game.teacherId) {
        socket.emit('classroomGameError', { error: 'Only the teacher can start this game', code: 'NOT_TEACHER' });
        return;
      }

      if (game.status !== 'waiting') {
        socket.emit('classroomGameError', { error: 'Game has already started or finished', code: 'GAME_ALREADY_STARTED' });
        return;
      }

      await updateClassroomGameStatus(payload.gameCode, 'playing');
      // Persist phase transition to playing for dead-room recovery across restarts
      void (async () => {
        try {
          const current = await getPersistedLiveRoomState(payload.gameCode);
          if (current) {
            current.currentPhase = 'playing';
            await persistLiveRoomState(current);
          }
        } catch (err) {
          logger.warn('CLASSROOM_GAME', `Failed to update phase in persisted room: ${err}`);
        }
      })();
      // authUserId was checked against game.teacherId above. Never throws.
      await bumpTeacherLastSeen(getSupabase(), authUserId);

      io.to(`classroom:${game.classroomId}`).emit('classroomGameStarted', {
        gameCode: payload.gameCode,
        // The client had no way to learn which classroom it was playing in —
        // this broadcast omitted it AND had no listener. Both are fixed now;
        // the receiver checks this against its own subscribed classroom rather
        // than trusting the room it thinks it is in.
        classroomId: game.classroomId,
        gameMode: game.settings.gameMode || 'classic',
        settings: game.settings,
        playerCount: game.players.length,
        vocabularyWords: game.vocabularyWords,
      });

      await captureLiveRoundStarted(game);

      logger.info('CLASSROOM_GAME', `Teacher ${authUserId} started game ${payload.gameCode}`);
    } catch (error) {
      logger.error('CLASSROOM_GAME', `Failed to start game: ${error}`);
      socket.emit('classroomGameError', { error: 'Failed to start game', code: 'START_FAILED' });
    }
  });

  // Changing the game WITHOUT minting a new code — the gap a blind critic
  // reproduced. Also its own module, and for the same reason.
  registerClassroomGameModeHandlers(io, socket);
  registerClassroomReteachHandlers(socket);
}

export default registerClassroomGameHandlers;
