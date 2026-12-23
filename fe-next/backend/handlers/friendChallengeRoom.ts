/**
 * The room behind a live friend challenge. Sending only stores a code: the room is opened by
 * whichever of the two players joins first, so it also exists for an accept hours later.
 */

import type { Server, Socket } from 'socket.io';
import { z } from 'zod';
import { createGame, getGame, transferHost } from '../modules/gameStateManager.js';
import { getSupabase } from '../modules/supabaseServer';
import { ensureLanguageLoaded } from '../dictionary.js';
import { acceptAndAnnounce } from './friendChallengeHandler';
import { challengeRoomCode } from '../modules/challengeRoomCode';
import { VALID_LANGUAGES } from '../routes/dailyChallenge/types';
import logger from '../utils/logger.js';

type Room = NonNullable<ReturnType<typeof getGame>>;

const CLOCK_SKEW_MS = 60_000;
/** 24 h to accept, then 24 h to show up. */
const MAX_AGE_MS = 48 * 60 * 60 * 1000;

interface ChallengeRow {
  id: string;
  challenger_id: string;
  challenged_id: string;
  status: 'pending' | 'accepted';
  game_language: string | null;
  created_at: string;
  expires_at: string;
}

const challengeByRoom = new WeakMap<object, ChallengeRow>();

const LanguageSchema = z.enum(VALID_LANGUAGES).catch('en');

function isLive(row: ChallengeRow): boolean {
  const age = Date.now() - Date.parse(row.created_at);
  if (!(age > -CLOCK_SKEW_MS && age < MAX_AGE_MS)) return false;
  return row.status === 'accepted' || (age < MAX_AGE_MS / 2 && Date.parse(row.expires_at) > Date.now());
}

/** Throws when the lookup itself failed: that is not the same answer as "no such challenge". */
async function findLiveChallenge(gameCode: string): Promise<ChallengeRow | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('friend_challenges')
    .select('id, challenger_id, challenged_id, status, game_language, created_at, expires_at')
    .eq('challenge_id', gameCode)
    .eq('challenge_type', 'new_game')
    .in('status', ['pending', 'accepted']);
  if (error) throw new Error(`friend challenge lookup failed: ${error.message}`);
  const sentByUs = (data as ChallengeRow[]).find((row) => challengeRoomCode(row.id, row.challenger_id, row.challenged_id) === gameCode);
  return sentByUs && isLive(sentByUs) ? sentByUs : null;
}

const isParticipant = (row: ChallengeRow, userId: string | undefined) =>
  !!userId && (row.challenger_id === userId || row.challenged_id === userId);

const verifiedId = (socket: Socket) => socket.data?.verifiedUserId as string | undefined;

/** Opens the missing room for one of its two players. False for everyone else. */
export async function openChallengeRoom(socket: Socket, gameCode: string): Promise<boolean> {
  const userId = verifiedId(socket);
  if (!userId) return false;
  const row = await findLiveChallenge(gameCode);
  if (!row || !isParticipant(row, userId)) return false;

  const language = LanguageSchema.parse(row.game_language);
  await ensureLanguageLoaded(language).catch((error: unknown) => logger.error('DICT', `Failed to preload ${language} for challenge ${gameCode}: ${error}`));
  if (getGame(gameCode)) return true;

  challengeByRoom.set(createGame(gameCode, { hostSocketId: '', hostUsername: '', language, visibility: 'private' }), row);
  logger.info('CHALLENGE', `Opened challenge room ${gameCode}`);
  return true;
}

/** Until someone hosts it, the seat is only for the two players of the challenge. */
export function takesChallengeHostSeat(socket: Socket, room: Room): boolean {
  const row = challengeByRoom.get(room);
  return !!row && !room.hostUsername && isParticipant(row, verifiedId(socket));
}

/** Call once the player is seated. Sitting down is also the friend's accept: opening the link sends no other one. */
export function settleChallengeSeat(io: Server, socket: Socket, room: Room, username: string): void {
  const row = challengeByRoom.get(room);
  if (!row) return;
  if (takesChallengeHostSeat(socket, room)) transferHost(room.gameCode, username);
  const userId = verifiedId(socket);
  if (userId === row.challenged_id && row.status === 'pending') {
    row.status = 'accepted';
    void acceptAndAnnounce(io, socket, row.id, userId);
  }
}
