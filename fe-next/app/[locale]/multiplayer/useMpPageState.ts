'use client';

import { redialSocket } from '@/lib/multiplayer/redialSocket';
/**
 * All state of the multiplayer page, as one hook. PageClient renders the
 * frame; `MpPhaseRouter` renders the phase from `resolveMpPagePhase`. Split out
 * of PageClient (FOUNDATION 2026-09-26); the code moved verbatim.
 */
import { useState, useCallback, useMemo, useEffect, useRef, useContext } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { sendLeaveRoom } from '@/lib/multiplayer/sendLeaveRoom';
import { readClassroomLiveFlags } from '@/lib/education/classroomLivePath';
import { useClassroomLiveGame } from '@/hooks/useLiveClassroomGameInfo';
import { useFollowedClassroomGame } from '@/components/student/live/useFollowedClassroomGame';
import { useTeacherStripState } from '@/components/education/controls/useTeacherStripState';
import { useIsVocabQuizRoom, quizOwnsRoundEnd } from '@/components/education/vocabQuiz/useIsVocabQuizRoom';
import { useQuizBossVerdict } from '@/components/education/boss/useQuizBossVerdict';
import { resolveClassroomContext, type ClassroomContext } from '@/lib/education/classroomRoomGone';
import { stopRecording } from '@/lib/analytics/studentScreens';
import { classJoinPathForDeadCode } from '@/lib/education/classJoinPathForDeadCode';
import { AD_FREE_ROUTE_CLASS } from '@/lib/admob-routes';
import { SocketContext } from '@/utils/SocketContext';
import { clearSessionPreservingUsername } from '@/utils/session';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useMusic } from '@/contexts/MusicContext';
import { useConnectionToasts } from '@/hooks/useConnectionToasts';
import { throttleLatest } from '@/utils/throttle';
import { useAchievementSocketBridge } from '@/hooks/useAchievementSocketBridge';
import { useMultiplayerAuth } from '@/hooks/useMultiplayerAuth';
import { useMultiplayerSession } from '@/hooks/useMultiplayerSession';
import { useMultiplayerGameFlow } from '@/hooks/useMultiplayerGameFlow';
import { useSeriesTracker } from '@/hooks/useSeriesTracker';
import { usePlayerJoinLeaveNotifications } from '@/hooks/usePlayerJoinLeaveNotifications';
import { useMultiplayerSounds } from '@/hooks/useMultiplayerSounds';
import { useReloadRejoin } from '@/hooks/useReloadRejoin';
import { useResultsSessionId, withResultsSessionId } from '@/hooks/useResultsSessionId';
import { useHideNavigation } from '@/contexts/NavigationContext';
import { useCrazyGamesAuth } from '@/hooks/useCrazyGamesAuth';
import { useGameActions, useGameStore, useGameActive, useShowStartAnimation } from '@/hooks/gameState';
import { stripMultiplayerExitParams } from '@/lib/multiplayer/stripExitParams';
import { joinCodeBoxHref } from '@/lib/navigation/eduExitTargets';
import { multiplayerExitDestination, mpExit, type MpExitReason } from '@/lib/multiplayer/exitDestination';
import { readPreviousInAppPath, useHeldMpExit } from '@/hooks/useMpExit';
import { resolveMpPagePhase } from '@/lib/multiplayer/mpPhase';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { ENTRY_HIDES_GLOBAL_CHROME } from '@/components/multiplayer/entry/entryChrome';
import type { Language, ActiveRoom, GameMode, RoomVisibility } from '@/shared/types/game';
import type { Socket } from 'socket.io-client';
import { useMultiplayerJoin } from './useMultiplayerJoin';
import { useQuickPlayIntent } from './useQuickPlayIntent';
import { useClassroomRoomWait, rejoinWaitingRoom } from './useClassroomRoomWait';
import { useClassroomGameMove } from './useClassroomGameMove';
import { useMpRoomSocket, type MpRoomPlayer, type MpHostLeftState } from './useMpRoomSocket';
import { useMpPageEffects } from './useMpPageEffects';
import { applyMpPreselectMode } from './preselectMode';
import { useMpFriendInvite } from './useMpFriendInvite';
import type { MpPhaseRouterProps } from './MpPhaseRouter';
import { isPracticeSeatPage, resolvePracticeSeatName } from '@/utils/practiceSeatStorage';

export function useMpPageState() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { isClassroomMode, isClassroomHost } = readClassroomLiveFlags(pathname, searchParams);
  const preselectedMode = searchParams?.get('mode') as GameMode | null;
  const autoCreate = searchParams?.get('autoCreate') === 'true';
  const urlQuickPlay = searchParams?.get('quickPlay') === 'true';
  const inviteUserId = searchParams?.get('invite') ?? null;
  const roomParam = searchParams?.get('room') ?? null;
  const { setGameMode: setStoreGameMode, setHostSelectedGameMode } = useGameActions();

  const [gameCode, setGameCode] = useState<string>('');
  const [roomName, setRoomName] = useState<string>('');
  const [hostUsername, setHostUsername] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isHost, setIsHost] = useState<boolean>(false);
  // Classroom flows create rooms with `isPrivate=true`; the server echoes the
  // flag in `joined` so the lobby can hide invite/share UI for them.
  const [isPrivate, setIsPrivate] = useState<boolean>(false);
  const [roomVisibility, setRoomVisibility] = useState<RoomVisibility>('public');
  const [error, setError] = useState<string>('');
  const [activeRooms, setActiveRooms] = useState<ActiveRoom[]>([]);
  const [roomLanguage, setRoomLanguage] = useState<Language | null>(null);
  const [playersInRoom, setPlayersInRoom] = useState<MpRoomPlayer[]>([]);
  // Coalesce roster updates: in busy rooms `updateUsers` can fire many times/sec
  // (presence/focus/score pings). Throttling to one apply per 150ms collapses the
  // re-render storm to ~6.7/s while always landing the latest roster.
  const setPlayersInRoomThrottled = useMemo(
    () => throttleLatest((users: MpRoomPlayer[]) => setPlayersInRoom(users), 150),
    []
  );
  useEffect(() => () => setPlayersInRoomThrottled.cancel(), [setPlayersInRoomThrottled]);
  const [isJoining, setIsJoining] = useState<boolean>(false);
  // Soft-cushion modal state for `hostLeftRoomClosing` (replaces the prior 2s
  // reload, audit 2026-05-10 #1): a 10-second readable explanation + exit button.
  const [hostLeftState, setHostLeftState] = useState<MpHostLeftState | null>(null);

  const setIsInGame = useHideNavigation();

  // Pre-select game mode from URL param (e.g., ?mode=word-hunt).
  // Default MP mode is 'random' when no URL override.
  useEffect(() => {
    applyMpPreselectMode(preselectedMode, {
      setGameMode: setStoreGameMode,
      setHostSelectedGameMode,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useConnectionToasts();

  const { t, language } = useLanguage();

  // classroom_host_lobby_viewed — fills instrumentation gap behind the 2026-09-10
  // rage-click signal on ?classroom=true&host=true. Mount-only.
  useEffect(() => {
    if (isClassroomMode && isClassroomHost) {
      trackGrowthEvent('classroom_host_lobby_viewed', { language });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { user, isAuthenticated, isSupabaseEnabled, profile, loading, refreshProfile } = useAuth();
  // CrazyGames requires displaying their usernames in multiplayer (Full Launch requirement)
  const { user: cgUser, isCrazyGames, login: loginCrazyGames } = useCrazyGamesAuth();
  const { stopMusic } = useMusic();
  // Lobby / countdown / in-game beds start on phase changes but nothing in the
  // live MP tree ever stopped them — browser-back or nav to another route left
  // the bed looping. This hook's page stays mounted across lobby → game →
  // results, so unmount == leaving the multiplayer route.
  useEffect(() => () => stopMusic(500), [stopMusic]);
  // Countdown overlay flag — flips beforeGame → inGame music once play begins.
  const showStartAnimation = useShowStartAnimation();

  const {
    username, setUsername,
    authLoadingStartTime, usernameManuallySetRef, hasSetRandomNameRef,
  } = useMultiplayerAuth(language as Language);

  const [lessonDataState, setLessonDataState] = useState<{
    lessonId: string; lessonName: string; vocabularyWords: string[];
    language: Language; gameMode?: GameMode;
    templateSettings?: { timerSeconds: number; difficulty: string; minWordLength: number; allowLateJoin: boolean } | null;
  } | null>(null);

  // Ref bridge: allows hooks called before the room socket to access it
  const socketRef = useRef<Socket | null>(null);

  const handleSetLessonData = useCallback((data: typeof lessonDataState) => { setLessonDataState(data); }, []);
  // A fresh, seated reload (decided by useMultiplayerSession) must return to the
  // game: this flag feeds useReloadRejoin, which re-emits `join` once the socket
  // is up. It used to be a no-op, so a reload dropped players on the room list.
  const [reloadRejoinPending, setReloadRejoinPending] = useState<boolean>(false);
  const handleSetAttemptingReconnect = useCallback((value: boolean) => setReloadRejoinPending(value), []);
  const settleReloadRejoin = useCallback(() => setReloadRejoinPending(false), []);

  const {
    setShouldAutoJoin, prefilledRoomCode, setPrefilledRoomCode, lessonData,
  } = useMultiplayerSession({
    language: language as Language, socket: null, isConnected: false,
    isActive, attemptingReconnect: false, username, profile,
    usernameManuallySetRef, hasSetRandomNameRef,
    onSetGameCode: setGameCode, onSetUsername: setUsername, onSetRoomName: setRoomName,
    onSetAttemptingReconnect: handleSetAttemptingReconnect,
    onSetRoomLanguage: setRoomLanguage, onSetLessonData: handleSetLessonData, t,
  });

  // The room's own record of what it is playing and whose class it belongs to
  // (a student's classroom lobby used to announce Classic mid-Vocab-Quiz).
  // Fetched for EVERY room, not only `?classroom=true` ones: a student who
  // typed a classroom code into the arcade lobby has no URL flag, and this
  // record (404 for arcade rooms) is the only signal that their exits must
  // stay in education.
  const { info: liveClassroomRecord, status: liveClassroomGameStatus } = useClassroomLiveGame(gameCode || prefilledRoomCode, true);
  // Tri-state: 'pending' while the record is still out, so the irreversible
  // classroom decisions (host transfer, room-gone, host-left) defer instead of
  // guessing arcade (pitfall class 1 — an optimistic default a later source
  // flips).
  const classroomContext = resolveClassroomContext({ urlClassroom: isClassroomMode, recordStatus: liveClassroomGameStatus });

  // A class code typed into the arcade lobby has no URL flag. A failed lookup may hide a class, so it stops recording too.
  useEffect(() => { if (classroomContext === 'classroom' || liveClassroomGameStatus === 'error') stopRecording(); }, [classroomContext, liveClassroomGameStatus]);

  // Ad gates read the URL, which misses a class code typed into the arcade lobby.
  const adFree = classroomContext !== 'arcade';
  useEffect(() => {
    if (!adFree) return;
    const root = document.documentElement;
    root.classList.add(AD_FREE_ROUTE_CLASS);
    return () => root.classList.remove(AD_FREE_ROUTE_CLASS);
  }, [adFree]);

  const {
    showResults, setShowResults, resultsData, setResultsData,
    isSpectator, setIsSpectator, spectators, setSpectators,
    pendingGameStart, setPendingGameStart, setGameStartTime,
    gameDuration, handleShowResults, handleReturnToRoom, handleUpgradeToPlayer,
  } = useMultiplayerGameFlow({ socketRef, gameCode, isAuthenticated, refreshProfile });

  // Stable reference: this is in the dep array of PlayerView's pendingGameStart
  // effect — an inline arrow would re-fire game-start side effects every render.
  const handleGameStartConsumed = useCallback(() => setPendingGameStart(null), [setPendingGameStart]);

  const router = useRouter();

  // A classroom room that stops existing must not hand its students to the
  // arcade. The decisions are pure (`lib/education/classroomRoomGone.ts`); the
  // call sites (host migration + room-gone in useMpRoomSocket, host-left modal
  // in PageClient) read them through a ref so socket handlers see the current
  // context rather than the one captured when the listener was registered.
  const leavingRef = useRef(false);
  const classroomDecisionRef = useRef<{ context: ClassroomContext; isHost: boolean }>({ context: 'pending', isHost: false });
  classroomDecisionRef.current = { context: classroomContext, isHost: isHost || isClassroomHost };

  // The room code a classroom student was turned away from; null = not ended.
  const [classroomEnded, setClassroomEnded] = useState<string | null>(null);
  const exitClassroomStudentToHub = useCallback(() => {
    const endedCode = gameCode || prefilledRoomCode || searchParams?.get('room') || '';
    // The page stays mounted under the ended card, so leave explicitly.
    sendLeaveRoom(socketRef.current, gameCode, username);
    try { sessionStorage.setItem('boggle_intentional_exit', '1'); } catch { /* storage blocked */ }
    clearSessionPreservingUsername(username);
    setIsActive(false); setIsHost(false); setIsPrivate(false); setGameCode('');
    setShowResults(false); setResultsData(null);
    setClassroomEnded(endedCode);
  }, [gameCode, prefilledRoomCode, searchParams, username, setIsActive, setIsHost, setIsPrivate, setGameCode, setShowResults, setResultsData]);
  // An arcade player whose room is gone gets a one-tap Quick Play offer, shown
  // by the entry screen (lib/multiplayer/roomEndedRecovery). Never classroom.
  const [roomEndedOffer, setRoomEndedOffer] = useState<{ seq: number } | null>(null);
  const roomEndedSeqRef = useRef(0);
  const offerQuickPlayRecovery = useCallback((goneCode: string) => {
    const offer = () => { roomEndedSeqRef.current += 1; setRoomEndedOffer({ seq: roomEndedSeqRef.current }); };
    if (!goneCode) { offer(); return; }
    void classJoinPathForDeadCode(goneCode, language).then((path) => (path ? router.push(path) : offer()));
  }, [language, router]);
  const clearRoomEndedOffer = useCallback(() => setRoomEndedOffer(null), []);
  // EVERY server-confirmed dead room, seq-bumped (handleRoomGone's arcade
  // paths). The entry flow watches this to close a join sheet still open for
  // the dead code — its CTA would otherwise keep firing joins into a room the
  // server already refused (GR #14164 rage clicks on "Join battle").
  const [joinRoomGone, setJoinRoomGone] = useState<{ code: string; seq: number } | null>(null);
  const joinRoomGoneSeqRef = useRef(0);
  const noteRoomGone = useCallback((goneCode: string) => {
    if (!goneCode) return;
    joinRoomGoneSeqRef.current += 1;
    setJoinRoomGone({ code: goneCode, seq: joinRoomGoneSeqRef.current });
  }, []);
  // The server wants a tap before it seats this visitor; the entry opens the join sheet.
  const [joinNeedsTap, setJoinNeedsTap] = useState<{ code: string; seq: number } | null>(null);
  const noteJoinNeedsTap = useCallback((code: string) => setJoinNeedsTap((prev) => ({ code, seq: (prev?.seq ?? 0) + 1 })), []);
  useEffect(() => {
    if (isActive) setRoomEndedOffer(null);
  }, [isActive]);
  // Early classroom joiner: the teacher's code is up but her room is not open yet — wait, never bounce.
  const practiceSeat = isPracticeSeatPage();
  const practiceSeatName = practiceSeat ? resolvePracticeSeatName(t) : null;
  const roomWait = useClassroomRoomWait({ socketRef, isActive, onGiveUp: exitClassroomStudentToHub,
    rejoin: (code) => rejoinWaitingRoom(handleJoin, { code, username: hostUsername || username, isHost: isClassroomHost, language }) });

  // Native-safe exit to the multiplayer lobby: reset MP state IN PLACE (no page
  // reload). Shared by the results "Exit" button and the host-left grace modal.
  // A hard `window.location.href` nav blanks the Capacitor static-export WebView;
  // flipping showResults/isActive off renders the lobby instantly instead.
  const leaveRoom = useCallback((studentHref?: string) => {
    // Tell the server we left BEFORE resetting local state, so the room drops us
    // from its roster (and migrates host if we were it) instead of keeping a
    // ghost player around for the next round. Mirrors the ConnectionBanner
    // onLeaveGame path.
    sendLeaveRoom(socketRef.current, gameCode, username);
    clearSessionPreservingUsername(username);
    setIsActive(false); setIsHost(false); setIsPrivate(false); setGameCode('');
    setShowResults(false); setResultsData(null);
    try { sessionStorage.setItem('boggle_intentional_exit', '1'); } catch { /* storage blocked */ }
    if (typeof window !== 'undefined') {
      const stripped = stripMultiplayerExitParams(window.location.href);
      if (stripped !== window.location.href) {
        window.history.replaceState({}, '', stripped);
      }
    }
    // Stripping the params says what this room is NOT; it does not say where the
    // user now is. Without them `/multiplayer` is the CONSUMER arcade lobby, so a
    // teacher leaving a classroom game was left in the consumer app (measured
    // 2026-09-15). The strip stays (it closes the 2026-05-04 reload-re-entry
    // trap) and the destination is chosen here with a real router navigation —
    // `replaceState` alone never re-runs route guards or the layout.
    const destination = studentHref ?? multiplayerExitDestination({
      isClassroomMode: classroomContext === 'classroom',
      isHost: isHost || isClassroomHost,
      locale: language,
      pathname,
    });
    // `null` = an ordinary arcade game, where the lobby genuinely is home and
    // the in-place reset above is the whole exit (a hard nav blanks the
    // Capacitor WebView). A router replace is SPA navigation, so it is safe too, and
    // Back then skips the room-less page this entry became.
    if (destination) router.replace(destination);
    return Boolean(destination);
  }, [gameCode, username, setIsActive, setIsHost, setIsPrivate, setGameCode, setShowResults, setResultsData,
      classroomContext, isHost, isClassroomHost, language, router, pathname]);
  const handleExitToLobby = useCallback(() => leaveRoom(), [leaveRoom]);

  // The page's `useMpExit()` target: every MP screen exits through here.
  // In-room reasons take the one in-place reset above (leaveRoom emit, session
  // clear, exit-param strip, classroom hub); only the entry's own
  // exits and continue-solo leave the multiplayer route.
  const exitNow = useCallback((reason: MpExitReason) => {
    const ctx = { isClassroomMode: classroomContext === 'classroom', isHost: isHost || isClassroomHost, locale: language, pathname };
    const action = mpExit(reason, { ...ctx, previousPath: readPreviousInAppPath() });
    const fromEntry = reason === 'back-from-entry' || reason === 'open-blast3d';
    if (!fromEntry) handleExitToLobby();
    // handleExitToLobby already pushed the classroom hub. The arcade solo
    // handoff still needs its own push after the leave.
    const arcadeHandoff = reason === 'continue-solo' && !multiplayerExitDestination(ctx);
    if (action.kind === 'navigate' && (fromEntry || arcadeHandoff)) router.push(action.href);
  }, [classroomContext, isHost, isClassroomHost, language, handleExitToLobby, router, pathname]);
  const exitMp = useHeldMpExit(classroomContext, pathname, exitNow);

  // PageClient is the ONE writer of the global nav-hiding state (pitfall
  // class 1): hidden in a room and on results; on entry per the ENTRY piece's
  // flag. MpScreen deliberately does not write it.
  useEffect(() => {
    setIsInGame(isActive || showResults || ENTRY_HIDES_GLOBAL_CHROME);
  }, [setIsInGame, isActive, showResults]);
  useEffect(() => {
    return () => setIsInGame(false);
  }, [setIsInGame]);

  const seriesTracker = useSeriesTracker();

  const gameActive = useGameActive();
  // Resolved mode of the running round — decides whether "Skip word" is offered.
  const liveGameMode = useGameStore((s) => s.gameMode);
  usePlayerJoinLeaveNotifications({
    players: playersInRoom,
    currentUsername: username,
    t,
    // The host's projector lobby shows arrivals and departures in its roster; the toast only covered its header.
    enabled: isActive && !isClassroomHost,
    deferToQueue: gameActive,
  });
  const mpSounds = useMultiplayerSounds();

  const {
    socket, isConnected, roomsLoading, attemptingReconnect,
    refreshRooms, signalIntentionalLeave,
    isPaused, pauseGame, resumeGame, extendTime, endRoundNow, skipTargetWord,
    classroomAccessibility, classroomLive, classroomLevel, classroomWordBank,
  } = useMpRoomSocket({
    language: language as Language, gameCode, username, roomName, isActive, isHost, roomLanguage,
    prefilledRoomCode, t,
    setIsHost, setIsActive, setIsPrivate, setRoomVisibility, setError, setIsJoining, setShouldAutoJoin, setPrefilledRoomCode,
    setRoomLanguage, setUsername, setGameCode, setRoomName, setActiveRooms, setIsSpectator, setSpectators,
    setPlayersInRoom, setPlayersInRoomThrottled, setPendingGameStart, setGameStartTime, setShowResults,
    setResultsData, setHostLeftState, onMatchStart: mpSounds.onMatchStart, roomWaitHold: roomWait.hold,
    onSessionWaiting: (href) => router.push(href),
    classroomContext, classroomDecisionRef, exitClassroomStudentToHub, offerQuickPlayRecovery, onRoomGone: noteRoomGone, onJoinNeedsTap: noteJoinNeedsTap, leavingRef, socketRef,
  });

  // Sync ref bridge so hooks called before the room socket get the latest socket
  socketRef.current = socket;
  const resultsSessionId = useResultsSessionId(socket);

  useReloadRejoin({ pending: reloadRejoinPending, socket, isConnected, isActive, onSettled: settleReloadRejoin });

  useAchievementSocketBridge(socket);
  // The record is fetched once; a teacher who changes game in the same room changes the mode.
  const liveClassroomGame = useFollowedClassroomGame(socket, gameCode || prefilledRoomCode, liveClassroomRecord);

  const cancelJoinRef = useRef<() => void>(() => {});
  const handleJoin = useMultiplayerJoin({
    socket, gameCode, username, roomName, hostUsername,
    language: language as Language, t, isSupabaseEnabled,
    user, profile, loading, authLoadingStartTime,
    setUsername, setError, setIsJoining, cancelJoinRef, leavingRef,
  });
  // The in-page Quick Start button hosts with options.quickPlay; the lobby must
  // see that too, not only ?quickPlay=true (PostHog inbox 01a0ed1f-f749).
  const { handleJoin: entryHandleJoin, quickPlay } = useQuickPlayIntent(handleJoin, urlQuickPlay);

  useMpFriendInvite({
    inviteUserId, roomParam, isAuthenticated, socket, isConnected, isActive, isHost, gameCode,
    hostName: profile?.display_name || username, language: language as Language, t, handleJoin,
    setGameCode, setRoomName, setHostUsername, setUsername,
  });

  // A pupil goes back to the code box, a teacher to their own page; anyone else is already in the lobby.
  const stopJoining = useCallback(() => {
    cancelJoinRef.current();
    roomWait.release();
    if (classroomContext !== 'classroom') return;
    leavingRef.current = true;
    leaveRoom(isHost || isClassroomHost ? undefined : joinCodeBoxHref(language, gameCode || prefilledRoomCode));
  }, [roomWait, classroomContext, leaveRoom, isHost, isClassroomHost, language, gameCode, prefilledRoomCode]);

  const retryClassroomRoom = useCallback((code: string) => {
    setClassroomEnded(null);
    try { sessionStorage.removeItem('boggle_intentional_exit'); } catch { /* storage blocked */ }
    handleJoin(false, null, code, undefined, username);
  }, [handleJoin, username]);

  /** The banner closes when the server seats the player again (onJoined), so a failed try can be repeated. */
  const rejoinAfterRemoval = useCallback(() => {
    handleJoin(false, null, gameCode, undefined, username);
  }, [handleJoin, gameCode, username]);

  // The teacher opened a new game for this class: re-join it in place (useClassroomGameMove).
  const followClassroomMove = useCallback((toCode: string, data: { fromCode?: string; reason?: string }) => {
    setHostLeftState(null);
    setClassroomEnded(null);
    roomWait.release();
    setIsActive(false); setShowResults(false); setResultsData(null); setGameCode('');
    try { sessionStorage.removeItem('boggle_intentional_exit'); } catch { /* storage blocked */ }
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('room')) {
          url.searchParams.set('room', toCode);
          window.history.replaceState({}, '', url.toString());
        }
      } catch { /* malformed URL: the join below still runs */ }
    }
    trackGrowthEvent('classroom_game_move_followed', { from_code: data?.fromCode ?? null, to_code: toCode, reason: data?.reason ?? null });
    handleJoin(false, null, toCode, undefined, username, { autoRetry: true });
  }, [roomWait, setIsActive, setShowResults, setResultsData, setGameCode, handleJoin, username]);
  useClassroomGameMove({
    socket, currentCode: gameCode || roomWait.waitingCode || prefilledRoomCode,
    isHost: isHost || isClassroomHost, follow: followClassroomMove,
  });

  useMpPageEffects({
    socket, t, username, isActive, gameCode, showResults, resultsData, showStartAnimation,
    playersInRoom, mpSounds, seriesTracker, audioCuesActive: !!classroomAccessibility?.audioCues,
    setRoomLanguage,
  });

  const handleManualReconnect = useCallback(() => {
    if (socket && !socket.connected) redialSocket(socket);
  }, [socket]);

  // PageClient renders UNDER the app-wide SocketProvider, so this reads the
  // global socket context. Its `serverShutdown` handler sets isServerUpdating
  // during a deploy — forward it so the ConnectionBanner shows "updating" copy.
  const globalSocket = useContext(SocketContext);
  const isServerUpdating = globalSocket?.isServerUpdating ?? false;

  const socketContextValue = useMemo(() => ({
    socket, isConnected, connectionError: error, isReconnecting: attemptingReconnect,
    isServerUpdating,
    getReconnectAttempt: () => 0, maxReconnectAttempts: 20, manualReconnect: handleManualReconnect,
  }), [socket, isConnected, error, attemptingReconnect, isServerUpdating, handleManualReconnect]);

  // Round state from the server's own traffic: the host never writes the store's `gameActive` (see controls/teacherStripVisibility).
  const teacherStrip = useTeacherStripState({ socket, isActive, isHost, isClassroomMode, showResults, storeGameActive: gameActive });
  const quizOwnsScreen = useIsVocabQuizRoom(socket);
  useQuizBossVerdict(socket);
  // A classroom quiz ends on the shared recap; without one, the board results would show zeros (see quizOwnsRoundEnd).
  const quizEndsThisRound = quizOwnsRoundEnd({ isQuizRoom: quizOwnsScreen, showResults, isActive, hasClassroomRecap: !!resultsData?.classroomSummary });
  const phase = resolveMpPagePhase({ showResults, quizEndsThisRound, isActive, isHost });

  const routerProps: MpPhaseRouterProps = {
    phase, gameCode, username, isHost, socket, roomLanguage,
    isClassroomMode: classroomContext === 'classroom',
    classroomGameMode: liveClassroomGame?.gameMode,
    onExitToLobby: handleExitToLobby, onUsernameChange: setUsername,
    resultsData: withResultsSessionId(resultsData, resultsSessionId), handleReturnToRoom, gameDuration, seriesTracker,
    entry: {
      handleJoin: entryHandleJoin, refreshRooms, activeRooms, roomsLoading,
      // Entry keeps the URL flag only: it auto-fires Quick Play on mount.
      isJoining, isAuthenticated, autoCreate, quickPlay: urlQuickPlay,
      // The teacher's practice seat joins under its own name: the server keeps the teacher's name for the host seat.
      displayName: practiceSeat ? practiceSeatName ?? '' : (isCrazyGames && cgUser?.username) || profile?.display_name || '', profileAvatar: profile?.avatar_config,
      onCrazyGamesLogin: isCrazyGames && !cgUser ? loginCrazyGames : undefined,
      prefilledRoom: practiceSeat && !practiceSeatName ? '' : prefilledRoomCode, defaultLanguage: language as Language,
      host: isClassroomHost,
      isClassroomMode, onStopJoining: classroomEnded === null ? stopJoining : null, waitingForTeacher: !!roomWait.waitingCode && !isClassroomHost,
      waitStalled: roomWait.stalled && !isClassroomHost, onWaitRetry: roomWait.retryNow,
      roomEndedOffer, onRoomEndedOfferShown: clearRoomEndedOffer, joinRoomGone, joinNeedsTap,
      setGameCode, setUsername, setRoomName, setHostUsername,
    },
    playersInRoom, handleShowResults, pendingGameStart, handleGameStartConsumed, lessonData,
    isPrivate, roomVisibility, quickPlay, classroomLive,
  };

  return {
    t, language, router, isClassroomMode, isClassroomHost, username, hostUsername, gameCode, prefilledRoomCode,
    isActive, isHost, showResults, gameActive, liveGameMode, playersInRoom, lessonDataState, liveClassroomGame,
    socket, isConnected, isSpectator, spectators, handleUpgradeToPlayer, signalIntentionalLeave,
    isPaused, pauseGame, resumeGame, extendTime, endRoundNow, skipTargetWord,
    classroomAccessibility, classroomLevel, classroomWordBank, teacherStrip, quizOwnsScreen,
    socketContextValue, hostLeftState, setHostLeftState, rejoinAfterRemoval, classroomContext, classroomDecisionRef, exitClassroomStudentToHub,
    classroomEnded, retryClassroomRoom, handleExitToLobby, exitMp, isJoining, stopJoining,
    routerProps,
  };
}
