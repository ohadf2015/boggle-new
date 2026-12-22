'use client';

/**
 * Host lobby (host is playing). One screen, no page scroll, at phone, desktop
 * and TV sizes. Ohad 2026-12: fewer controls, clearer order, more life.
 *   header  [exit] [room code → invite sheet] … [more]
 *   phone   status lane · invite card · live seats + one-tap reactions · 4 mode tiles
 *   footer  [START] — the one solid CTA
 * Chat, how to play, round settings, sound, bots, the waiting game, quests and
 * the TV toggle all live behind the one "more" control (LobbyMoreMenu).
 * Desktop (≥720px) keeps the 7/5 grid: seats + mode left; invite QR, settings
 * summary and a chat launcher right. Timers / bot rescue / start guards live
 * in `useHostLobby`.
 */
import { QuestGoalChip } from '@/components/quests/QuestGoalChip';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { BookOpen, Bot, CircleHelp, MessageCircle, Monitor, Settings } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { useLobbyEmotes } from '@/hooks/useLobbyEmotes';
import { MpHudBar } from '@/components/multiplayer/shell/MpHudBar';
import { MpRoomCode } from '@/components/multiplayer/shell/MpRoomCode';
import { StartButton } from './pre-game/StartButton';
import { PlayerRoster } from './pre-game/PlayerRoster';
import { BattleModeCard } from './pre-game/BattleModeCard';
import { AdvancedSettingsModal } from './pre-game/AdvancedSettingsModal';
import { DesktopLobbyLayout, InviteCard } from './pre-game/desktop';
import { LobbyOnlineFriends } from '@/components/multiplayer/lobby/LobbyOnlineFriends';
import { LobbyVisibilityChip } from '@/components/multiplayer/lobby/LobbyVisibilityChip';
import { LobbyInviteHero } from '@/components/multiplayer/lobby/LobbyInviteHero';
import { LobbyMoreMenu, LobbyMoreRow } from '@/components/multiplayer/lobby/LobbyMoreMenu';
import { QuickReactions } from '@/components/multiplayer/lobby/QuickReactions';
import { WaitingGameDock } from '@/components/multiplayer/lobby/waitingGame/WaitingGameDock';
import TvTutorialOverlay from './tv-broadcast/TvTutorialOverlay';
import { useHostLobby, LOBBY_MAX_PLAYERS, type HostLobbyPlayer } from '@/components/multiplayer/lobby/useHostLobby';
import { HostStatusLane } from '@/components/multiplayer/lobby/HostStatusLane';
import { useChatUnread } from '@/components/multiplayer/lobby/useChatUnread';
import { useLobbyWide } from '@/components/multiplayer/lobby/useLobbyWide';
import { lobbySeats, lobbyMax, startSublabel, LOBBY_SEATS } from '@/components/multiplayer/lobby/lobbySeats';
import {
  LobbyExitButton, LobbyChatLauncher, LobbyCountPill, LobbyChatPanel, InviteSheet, HowToPlaySheet, ChatSheet,
} from '@/components/multiplayer/lobby/LobbyChrome';
import { LobbySettingsSummary } from '@/components/multiplayer/lobby/LobbySettingsSummary';
import { useAvatarPremium } from '@/hooks/useAvatarPremium';
import { getOrCreateStoredCustomAvatar, setStoredCustomAvatar } from '@/utils/profileStorage';
import { languageFlag, languageLabelKey } from '@/lib/i18n/languageLabels';
import { MAX_BOTS_PER_ROOM } from '@/shared/constants/gameConstants';
import { cn } from '@/lib/utils';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import type { Language, LetterGrid, DifficultyLevel, RoomVisibility } from '@/shared/types/game';
import type { GameModeOption } from '@/components/GameModeSelector';

const AvatarBuilderModal = dynamic(() => import('@/components/avatar/AvatarBuilderModal'), { ssr: false });

export { QUICKPLAY_AUTO_FILL_SECONDS } from '@/components/multiplayer/lobby/useHostLobby';

interface TournamentData {
  currentRound?: number;
  totalRounds?: number;
  standings?: unknown[];
  isComplete?: boolean;
}

interface LessonData {
  lessonId: string;
  lessonName: string;
  vocabularyWords: string[];
  language: Language;
  /** Game mode the teacher chose; seeds the host's mode selector. */
  gameMode?: GameModeOption;
  templateSettings?: { timerSeconds: number; difficulty: string; minWordLength: number; allowLateJoin: boolean } | null;
}

interface HostPreGameViewProps {
  gameCode: string;
  roomLanguage: Language;
  language: Language;
  username: string;
  t: (path: string, fallbackOrParams?: string | Record<string, string | number>, params?: Record<string, string | number>) => string;
  timerValue: number;
  setTimerValue: React.Dispatch<React.SetStateAction<number>>;
  timerDirection: number;
  setTimerDirection: React.Dispatch<React.SetStateAction<number>>;
  difficulty: DifficultyLevel;
  setDifficulty: React.Dispatch<React.SetStateAction<DifficultyLevel>>;
  minWordLength: number;
  setMinWordLength: React.Dispatch<React.SetStateAction<number>>;
  gameType: 'regular' | 'tournament';
  setGameType: React.Dispatch<React.SetStateAction<'regular' | 'tournament'>>;
  tournamentRounds: number;
  setTournamentRounds: React.Dispatch<React.SetStateAction<number>>;
  tournamentData: TournamentData | null;
  hostPlaying: boolean;
  setHostPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  playersReady: (string | HostLobbyPlayer)[];
  /** Usernames the server reports as lobby-ready (non-host). */
  readyUsernames?: string[];
  /** Total non-host humans the server is tracking for readiness. */
  readyTotal?: number;
  /** Server-owned lobby auto-start countdown (seconds), or null when idle. */
  autoStartSecondsLeft?: number | null;
  onCancelAutoStart?: () => void;
  playerWordCounts: Record<string, number>;
  shufflingGrid: LetterGrid | null;
  highlightedCells: { row: number; col: number }[];
  tableData: LetterGrid;
  onStartGame: () => void;
  /** Start straight away with bots (rescue paths + the explicit vs-bots tap). */
  onAutoStartWithBots?: () => void;
  onExitRoom: () => void;
  onCancelTournament: () => void;
  onRegenerateBoard?: () => void;
  tournamentCreating: boolean;
  lessonData?: LessonData | null;
  onNameChange?: (newName: string) => void;
  onAvatarChange?: (config: CustomAvatarConfig) => void;
  /** Quick Play / classroom: no invite or share affordances. */
  isPrivate?: boolean;
  roomVisibility?: RoomVisibility;
  /** Quick Play: auto-fill bots + start. */
  isQuickPlay?: boolean;
}

type T = (path: string, params?: Record<string, string | number>) => string;

// Sections sit straight on the lobby backdrop: spacing only, no panel chrome.
const CARD = 'p-1 min-[720px]:p-2 desktop-tall:p-3';


type Sheet = 'invite' | 'howto' | 'chat' | null;

function HostPreGameView(props: HostPreGameViewProps): React.ReactElement {
  const {
    gameCode, roomLanguage, username, timerValue, setTimerValue, difficulty, setDifficulty, minWordLength, setMinWordLength,
    hostPlaying, setHostPlaying, playersReady, readyUsernames = [], readyTotal = 0, autoStartSecondsLeft = null, onCancelAutoStart,
    onExitRoom, tournamentCreating, lessonData, onNameChange, onAvatarChange, isPrivate = false, roomVisibility = 'public', isQuickPlay = false,
  } = props;
  const t = props.t as T;
  const lobby = useHostLobby({
    gameCode, username, hostPlaying, playersReady, timerValue, setTimerValue, setDifficulty, setMinWordLength,
    tournamentCreating, lessonData, isPrivate, roomVisibility, isQuickPlay, onStartGame: props.onStartGame, onAutoStartWithBots: props.onAutoStartWithBots,
  });
  const { isAuthenticated, updateProfile } = useAuth();
  const { isOnCrazyGamesPlatform } = useCrazyGames();
  const { sendEmote, cooldownActive } = useLobbyEmotes({ socket: lobby.socket });

  const [sheet, setSheet] = useState<Sheet>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const closeSheet = () => setSheet(null);
  const unread = useChatUnread({ socket: lobby.socket, username, open: sheet === 'chat' });
  const wide = useLobbyWide();

  const [isAvatarBuilderOpen, setIsAvatarBuilderOpen] = useState(false);
  const avatarPremium = useAvatarPremium();
  const [currentAvatar, setCurrentAvatar] = useState<CustomAvatarConfig>(() => getOrCreateStoredCustomAvatar());
  const handleAvatarSave = async (config: CustomAvatarConfig) => {
    setStoredCustomAvatar(config);
    setCurrentAvatar(config);
    onAvatarChange?.(config);
    setIsAvatarBuilderOpen(false);
    await updateProfile({ avatar_config: config }).catch(() => {});
  };
  const handleSelfNameChange = (newName: string) => {
    const trimmed = newName.trim();
    if (trimmed && trimmed !== username) onNameChange?.(trimmed);
  };

  // A classroom room's mode was fixed in the setup wizard: no picker here.
  const isClassroomRoom = Boolean(lessonData);
  const canInvite = !isPrivate && !isClassroomRoom;
  const seats = lobbySeats(lobby.seatedPlayers, username, readyUsernames);
  const botCount = seats.filter((s) => s.isBot).length;
  const canAddBot = seats.length < Math.min(LOBBY_MAX_PLAYERS, LOBBY_SEATS) && botCount < MAX_BOTS_PER_ROOM;
  // "Everyone's in" is the server's call (playersReadyUpdate totals), not a
  // client recount — one source of truth (pitfall class 3).
  const allReady = readyTotal > 0 && readyUsernames.length >= readyTotal;
  const sublabel = lobby.startsVsBots
    ? t('mpUi.lobby.seatsTaken', { count: seats.length, max: lobbyMax(seats.length) })
    : startSublabel({ seated: seats.length, humanGuests: lobby.humanGuestCount, t });
  // Inviting leads until a friend is in — and always in a private room, where the link is the only way in.
  const inviteLeads = lobby.humanGuestCount === 0 || roomVisibility === 'private';

  const statusLane = (
    <HostStatusLane
      t={t}
      autoStartSecondsLeft={autoStartSecondsLeft}
      onCancelAutoStart={onCancelAutoStart}
      botCountdown={lobby.botCountdown}
      onCancelBotCountdown={lobby.cancelBotCountdown}
      showSoloPrompt={lobby.showSoloPrompt}
      onPlayVsBots={lobby.startsVsBots ? undefined : lobby.handleSoloPlayVsBots}
      adHold={lobby.anyAdActive}
    />
  );

  const onlineFriends = canInvite && <LobbyOnlineFriends gameCode={gameCode} onMore={() => setSheet('invite')} />;

  const roster = (
    // Never squeezed: a big room's grid caps and scrolls itself (deskWall), so seat names are never cut.
    <div className={cn(CARD, 'min-[720px]:flex min-[720px]:flex-col shrink-0')}>
      <PlayerRoster
        className="min-[720px]:min-h-0 min-[720px]:flex-1"
        players={lobby.seatedPlayers}
        username={username}
        gameCode={gameCode}
        maxPlayers={LOBBY_MAX_PLAYERS}
        readyUsernames={readyUsernames}
        t={t}
        onSelfAvatarClick={() => setIsAvatarBuilderOpen(true)}
        onSelfNameChange={handleSelfNameChange}
        canEditSelfName={!isAuthenticated}
        botChairs={false}
        waitingGame={false}
        footer={<QuickReactions onReact={sendEmote} t={t} disabled={cooldownActive} className="pt-1" />}
      />
    </div>
  );

  const modePicker = !isClassroomRoom && (
    // Grows into free height but never shrinks below its content, so tiles can never be squashed into overlapping rows.
    <div className={cn(CARD, 'flex-[1_0_auto] flex flex-col')}>
      <BattleModeCard
        fill
        selectedGameMode={lobby.selectedGameMode}
        setSelectedGameMode={lobby.setSelectedGameMode}
        t={t}
        isAdmin={lobby.isAdmin}
        showInWorkModes={lobby.canSeeInWorkModes}
        language={roomLanguage}
      />
    </div>
  );

  const startButton = (
    <StartButton
      onStartGame={lobby.handleStartClick}
      disabled={lobby.isStartDisabled}
      tournamentCreating={tournamentCreating}
      playerCount={seats.length}
      maxPlayers={lobbyMax(seats.length)}
      t={t}
      labelKey={isClassroomRoom ? 'hostView.startClassGame' : lobby.startsVsBots ? 'hostView.startVsBots' : undefined}
      sublabel={sublabel}
      celebrate={allReady}
    />
  );

  // Everything that is not invite · seats · mode · GO lives in one tray.
  const more = (
    <LobbyMoreMenu t={t} unread={unread}>
      {(close) => {
        const open = (fn: () => void) => () => { close(); fn(); };
        return (
          <>
            <LobbyMoreRow testId="more-chat" icon={MessageCircle} label={t('mpUi.lobby.chat')} detail={unread > 0 ? t('mpUi.lobby.chatUnread', { count: unread }) : t('mpUi.lobby.chatHint')} onSelect={open(() => setSheet('chat'))} />
            {!isClassroomRoom && <LobbyMoreRow testId="more-howto" icon={CircleHelp} label={t('mpUi.lobby.howToPlay')} onSelect={open(() => setSheet('howto'))} />}
            <LobbyMoreRow testId="more-settings" icon={Settings} label={t('mpUi.lobby.editSettings')} detail={`${languageFlag(roomLanguage)} ${t(languageLabelKey(roomLanguage))}`} onSelect={open(() => setSettingsOpen(true))} />
            {canAddBot && (
              <LobbyMoreRow testId="more-add-bot" icon={Bot} label={t('hostView.addBot')} onSelect={() => lobby.socket?.emit('addBot', { difficulty: 'medium', gameCode })} />
            )}
            {/* TV/projector toggle: useHostViewState pins phones to player mode, so it only shows where it can work. */}
            <div className="hidden lg:block">
              <LobbyMoreRow testId="more-tv-mode" icon={Monitor} label={t('hostView.broadcastModeTitle')} detail={t('hostView.broadcastModeDesc')} pressed={!hostPlaying} onSelect={open(() => setHostPlaying((prev) => !prev))} />
            </div>
            {!isClassroomRoom && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <WaitingGameDock t={t} className="w-full" />
                <QuestGoalChip screen="multiplayer" />
              </div>
            )}
          </>
        );
      }}
    </LobbyMoreMenu>
  );

  return (
    <div className="h-full flex flex-col w-full text-neo-white relative lg:max-w-[calc(1280px*var(--mp-u,1))] lg:mx-auto">
      {lessonData && (
        <div className="shrink-0 flex items-center gap-2 px-3 py-1.5 bg-neo-purple/20 border-b-2 border-neo-purple/50 text-sm min-w-0">
          <BookOpen aria-hidden="true" className="w-4 h-4 text-neo-purple shrink-0" />
          <span className="font-bold text-neo-purple shrink-0">{t('hostView.lessonMode')}:</span>
          <span className="truncate" dir="auto">{lessonData.lessonName}</span>
          <span className="text-xs text-neo-white/60 shrink-0">({lessonData.vocabularyWords.length} {t('hostView.words')})</span>
        </div>
      )}

      <header className="shrink-0 border-b-2 border-neo-black/70">
        <MpHudBar
          className="grid-cols-[auto_1fr_auto]"
          start={<LobbyExitButton onPress={onExitRoom} t={t} />}
          center={
            isPrivate
              ? <LobbyCountPill count={seats.length} max={lobbyMax(seats.length)} />
              : (
                <div className="flex min-w-0 items-center justify-center gap-2">
                  <MpRoomCode code={gameCode} size="chip" onCopy={() => setSheet('invite')} className="px-2 text-[24px] tracking-[0.1em] [&>svg]:hidden min-[720px]:text-[length:calc(28px*var(--mp-u,1))] min-[720px]:tracking-[0.2em] min-[720px]:[&>svg]:inline" />
                  <LobbyVisibilityChip visibility={roomVisibility} t={t} />
                </div>
              )
          }
          end={more}
        />
      </header>

      {/*
       * main is the SINGLE scroll region — the CTA strip is a pinned sibling
       * below it, so it never scrolls. No overflow-hidden anywhere —
       * overflowing content grows main's scroll, never clips.
       */}
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col">
        <h1 className="sr-only">{t('hostView.lobbyTitle')}</h1>

        {wide ? (
          <div className="flex flex-col flex-1 min-h-0">
            <DesktopLobbyLayout
              leftContent={
                <>
                  {roster}
                  {modePicker}
                </>
              }
              rightContent={
                <div data-testid="desktop-chat-area" className="flex-1 min-h-0 flex flex-col gap-4">
                  {statusLane}
                  {onlineFriends}
                  {canInvite && <InviteCard gameCode={gameCode} hostName={username} t={props.t} showHint={lobby.humanGuestCount === 0} className="flex-1 justify-center" />}
                  <div className="flex justify-center">
                    <LobbySettingsSummary timerValue={timerValue} difficulty={difficulty} minWordLength={minWordLength} t={t} onPress={() => setSettingsOpen(true)} />
                  </div>
                  <LobbyChatLauncher onPress={() => setSheet('chat')} unread={unread} t={t} className={canInvite ? undefined : 'mt-auto'} />
                </div>
              }
            />
          </div>
        ) : (
          <div data-testid="lobby-phone" className="flex flex-col">
            <div className="flex-1 flex flex-col gap-3 px-3 py-2 w-full max-w-[600px] mx-auto">
              {statusLane}
              {canInvite && (
                <LobbyInviteHero gameCode={gameCode} hostName={username} t={t} emphasis={inviteLeads ? 'hero' : 'quiet'} utmSource="lobby-hero" />
              )}
              {onlineFriends}
              {roster}
              {modePicker}
            </div>
          </div>
        )}
      </main>
      {/* Pinned after the scroll region, so the one CTA never scrolls away. */}
      <div data-testid={wide ? 'lobby-wide-footer' : 'lobby-phone-footer'} className={wide ? 'shrink-0 px-6 py-3' : 'shrink-0 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]'}>
        <div className={wide ? 'mx-auto w-full max-w-[480px] tv:max-w-[720px]' : 'max-w-[600px] mx-auto'}>{startButton}</div>
      </div>

      <AdvancedSettingsModal
        hideTrigger
        timerValue={timerValue}
        setTimerValue={setTimerValue}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        minWordLength={minWordLength}
        setMinWordLength={setMinWordLength}
        roomLanguage={roomLanguage}
        onRoomLanguageChange={lobby.handleRoomLanguageChange}
        t={t}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
      {canInvite && <InviteSheet open={sheet === 'invite'} onClose={closeSheet} gameCode={gameCode} hostName={username} t={t} />}
      <HowToPlaySheet open={sheet === 'howto'} onClose={closeSheet} mode={lobby.selectedGameMode} lang={roomLanguage} t={t} />
      <ChatSheet open={sheet === 'chat'} onClose={closeSheet} t={t}>
        <LobbyChatPanel username={username} isHost gameCode={gameCode} t={t} crazyGames={isOnCrazyGamesPlatform} />
      </ChatSheet>

      <TvTutorialOverlay onComplete={lobby.closeTvTutorial} onSkip={lobby.closeTvTutorial} t={t} forceShow={lobby.showTvTutorial} />
      <AvatarBuilderModal
        isOpen={isAvatarBuilderOpen}
        onClose={() => setIsAvatarBuilderOpen(false)}
        onSave={handleAvatarSave}
        initialConfig={currentAvatar}
        premium={avatarPremium}
      />
    </div>
  );
}

export default HostPreGameView;
