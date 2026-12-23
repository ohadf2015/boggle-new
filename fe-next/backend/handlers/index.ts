/**
 * Socket Handler Registry
 * Central export for all socket event handlers
 */

import type { Server, Socket } from 'socket.io';

import { registerGameHandlers, MAX_PLAYERS_PER_ROOM } from './gameHandler.js';
import { registerWordHandlers } from './wordHandler.js';
import { registerChatHandlers } from './chatHandler.js';
import { registerBotHandlers } from './botHandler.js';
import { registerTournamentHandlers } from './tournamentHandler.js';
import { registerPresenceHandlers, startConnectionHealthCheck } from './presenceHandler.js';
import { registerConnectionPageHandler } from './connectionPageHandler.js';
import { registerFriendMessagingHandlers } from './friendMessagingHandler.js';
import { registerFriendChallengeHandlers } from './friendChallengeHandler.js';
import { registerUserReportHandlers } from './userReportHandler.js';
import { registerHostHandlers } from './hostHandler.js';
import { registerConnectionHandlers } from './connectionHandler.js';
import { registerHintHandlers } from './hintHandler.js';
import { registerEngagementHandlers } from './engagementHandler.js';
import { registerEarthquakeHandlers } from './earthquakeHandler.js';
import { registerScorecardHandlers } from './scorecardHandler.js';
import { registerVocabularyHandlers } from './vocabularyHandler.js';
import { registerClassroomGameHandlers } from './classroomGameHandler.js';
import { registerClassroomPressureHandlers } from './classroomPressureHandler.js';
import { registerClassroomSiegeHandlers } from './classroomSiegeHandler.js';
import { registerAvatarHandlers } from './avatarHandler.js';
import { registerWordHuntHandlers } from './wordHuntHandler.js';
import { registerWheelRushHandlers } from './wheelRushHandler.js';
import { registerCrosswordHandlers } from './crosswordHandler.js';
import { registerWordTowerHandlers } from './wordTowerHandler.js';
import { registerWordCraftHandlers } from './wordcraftHandler.js';
import { registerKickHandler } from './kickHandler.js';
import { registerReactionHandlers } from './reactionHandler.js';
import { registerArcadePartyHandlers } from './arcadePartyHandler.js';
import { registerLobbyEmoteHandlers } from './lobbyEmoteHandler.js';
import { registerLobbyAdGateHandlers } from './lobbyAdGateHandler.js';
import { registerSignInHoldHandlers } from './signInHoldHandler.js';
import { registerGiftHandlers } from './giftHandler.js';
import { registerBoostHandlers } from './boostHandler.js';
import { registerTeacherControlsHandlers } from './teacherControlsHandler.js';
import { registerVocabQuizHandlers } from './vocabQuizHandler.js';
import { registerWordcraftClassroomHandlers } from './wordcraftClassroomHandler.js';
import { registerClassroomEconomyHandlers } from './classroomEconomyHandler.js';
import { registerMatchmakingHandlers } from './matchmakingHandler.js';
import { getGame } from '../modules/gameStateManager.js';
import { registerRivalSync } from '../modules/rivalSync.js';

/**
 * Register all socket event handlers for a connection
 * @param io - Socket.IO server instance
 * @param socket - Socket.IO socket instance
 */
function registerAllHandlers(io: Server, socket: Socket): void {
  registerGameHandlers(io, socket);
  registerWordHandlers(io, socket);
  registerChatHandlers(io, socket);
  registerBotHandlers(io, socket);
  registerTournamentHandlers(io, socket);
  registerPresenceHandlers(io, socket);
  registerConnectionPageHandler(io, socket);
  registerFriendMessagingHandlers(io, socket);
  registerFriendChallengeHandlers(io, socket);
  registerUserReportHandlers(io, socket);
  registerHostHandlers(io, socket);
  registerConnectionHandlers(io, socket);
  registerHintHandlers(io, socket);
  registerEngagementHandlers(io, socket);
  registerEarthquakeHandlers(io, socket);
  registerScorecardHandlers(io, socket);
  registerVocabularyHandlers(socket, (code: string) => {
    return getGame(code);
  });
  registerClassroomGameHandlers(io, socket);
  registerClassroomPressureHandlers(io, socket);
  registerClassroomSiegeHandlers(io, socket);
  registerAvatarHandlers(io, socket);
  registerWordHuntHandlers(io, socket);
  registerWheelRushHandlers(io, socket);
  registerCrosswordHandlers(io, socket);
  registerWordTowerHandlers(io, socket);
  registerWordCraftHandlers(io, socket);
  registerKickHandler(io, socket);
  registerReactionHandlers(io, socket);
  registerArcadePartyHandlers(io, socket);
  registerRivalSync(io, socket);
  registerLobbyEmoteHandlers(io, socket);
  registerLobbyAdGateHandlers(io, socket);
  registerSignInHoldHandlers(io, socket);
  registerGiftHandlers(io, socket);
  registerBoostHandlers(io, socket);
  registerTeacherControlsHandlers(io, socket);
  // Registered AFTER teacher controls: both listen on pauseGame/resumeGame/
  // endRoundNow/skipTargetWord and each returns early for the other's rooms —
  // the quiz one when the room has no quiz session, the board one when the room
  // has no running board timer.
  registerVocabQuizHandlers(io, socket);
  registerWordcraftClassroomHandlers(io, socket);
  registerClassroomEconomyHandlers(io, socket);
  registerMatchmakingHandlers(io, socket);
}

export {
  registerAllHandlers,
  startConnectionHealthCheck,
  MAX_PLAYERS_PER_ROOM
};
