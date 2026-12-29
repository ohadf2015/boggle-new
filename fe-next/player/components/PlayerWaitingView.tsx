'use client';

/**
 * Joiner lobby — the host's lobby, mirrored (Ohad 2026-12):
 *   header  [exit] [board language] … [more]
 *   phone   invite row · DJ Lexi + status · live seats + one-tap reactions · the host's mode (live tiles)
 *   footer  READY toggle — the one solid CTA
 * Chat, how to play, sound, the waiting game and quests live behind "more".
 * Desktop (≥720px): seats + status + mode left; invite + chat right (the base
 * suite pins chat as mounted on the joiner's desktop rail).
 * A classroom student gets EduStudentLobby instead (unchanged contract).
 */
import { QuestGoalChip } from '@/components/quests/QuestGoalChip';
import React, { memo, useState, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Check, CircleHelp, MessageCircle, Pencil, X } from 'lucide-react';
import Avatar from '../../components/Avatar';
import AvatarBuilderModal from '../../components/avatar/AvatarBuilderModal';
import { useAvatarPremium } from '@/hooks/useAvatarPremium';
import { LobbyAutoStartStatus } from '@/components/lobby/LobbyAutoStartStatus';
import { EmoteTray } from './lobby/EmoteTray';
import { useSocketOptional } from '@/utils/SocketContext';
import { useLobbyEmotes } from '@/hooks/useLobbyEmotes';
import { useLobbyAdGate } from '@/hooks/useLobbyAdGate';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { PlayerRoster } from '../../host/components/pre-game/PlayerRoster';
import { DesktopLobbyLayout, InviteCard } from '../../host/components/pre-game/desktop';
import { GameInstructions } from '../../host/components/pre-game/GameInstructions';
import type { GameModeOption } from '@/components/GameModeSelector';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../components/ui/alert-dialog';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { getOrCreateStoredCustomAvatar, setStoredCustomAvatar } from '@/utils/profileStorage';
import { type CustomAvatarConfig } from '@/shared/types/customAvatar';
import { useGameMode } from '@/hooks/gameState';
import { languageFlag, languageLabelKey } from '@/lib/i18n/languageLabels';
import { DJMascot } from '@/components/ui/DJMascot';
import { MpHudBar } from '@/components/multiplayer/shell/MpHudBar';
import { lobbySeats, readyTally, LOBBY_SEATS } from '@/components/multiplayer/lobby/lobbySeats';
import { ReadyButton } from '@/components/multiplayer/lobby/ReadyButton';
import { ReadyMeter } from '@/components/multiplayer/lobby/ReadyMeter';
import { LobbyQuip } from '@/components/multiplayer/lobby/LobbyQuip';
import { WaitingGameDock } from '@/components/multiplayer/lobby/waitingGame/WaitingGameDock';
import { useChatUnread } from '@/components/multiplayer/lobby/useChatUnread';
import { useLobbyWide } from '@/components/multiplayer/lobby/useLobbyWide';
import { LobbyExitButton, LobbyChatPanel, HowToPlaySheet, ChatSheet } from '@/components/multiplayer/lobby/LobbyChrome';
import { LobbyMoreMenu, LobbyMoreRow } from '@/components/multiplayer/lobby/LobbyMoreMenu';
import { LobbyInviteHero } from '@/components/multiplayer/lobby/LobbyInviteHero';
import { QuickReactions } from '@/components/multiplayer/lobby/QuickReactions';
import { BattleModeCard } from '../../host/components/pre-game/BattleModeCard';
import { LobbySettingsSummary } from '@/components/multiplayer/lobby/LobbySettingsSummary';
import { useLobbySettingsFor } from '@/components/multiplayer/lobby/lobbySettingsStore';
import { useLobbySettingsSync } from '../hooks/useLobbySettingsSync';
import type { Language, Avatar as AvatarType, PresenceStatus } from '@/shared/types/game';
import { VOCAB_QUIZ_MODE, type ClassroomGameMode } from '@/shared/types/vocabQuiz';
import { EduStudentLobby } from '@/components/education/live/EduStudentLobby';
import { useEduLiveSurfaces } from '@/components/education/live/eduLiveSurfaces';
import { AvatarQuickPick } from '@/components/student/live/AvatarQuickPick';
import { isPracticeSeatPage } from '@/utils/practiceSeatStorage';
import { StudentExitDialog } from '@/components/student/live/StudentExitDialog';

const CrazyGamesBanner = dynamic(() => import('@/components/CrazyGamesBanner'), { ssr: false });

interface PlayerReadyInfo {
  username: string;
  avatar?: AvatarType;
  isHost?: boolean;
  isBot?: boolean;
  presenceStatus?: PresenceStatus;
  isWindowFocused?: boolean;
}

interface PlayerWaitingViewProps {
  gameCode: string;
  gameLanguage: Language | null;
  username: string;
  t: (path: string, fallbackOrParams?: string | Record<string, string | number>, params?: Record<string, string | number>) => string;
  playersReady: (string | PlayerReadyInfo)[];
  showQR: boolean;
  setShowQR: (show: boolean) => void;
  showExitConfirm: boolean;
  setShowExitConfirm: (show: boolean) => void;
  onExitRoom: () => void;
  onConfirmExit: () => void;
  onNameChange?: (newName: string) => void;
  onAvatarChange?: (config: CustomAvatarConfig) => void;
  /** Usernames the server reports as ready (non-host). Drives seat badges. */
  readyUsernames?: string[];
  isReady?: boolean;
  /** Toggle local ready state (emits `lobbyReady`). Absent on spectators. */
  onToggleReady?: () => void;
  readyInFlight?: boolean;
  /** A teacher's class: no share code, invite, chat or ad slot. */
  isClassroomMode?: boolean;
  /** The mode the teacher picked, from the room's own record. */
  classroomGameMode?: ClassroomGameMode;
}

type T = (path: string, params?: Record<string, string | number>) => string;

// Sections sit straight on the lobby backdrop: spacing only, no panel chrome.
const CARD = 'p-1 desktop-tall:p-2';

const PlayerWaitingView: React.FC<PlayerWaitingViewProps> = (props): React.ReactElement => {
  const {
    gameCode, gameLanguage, username, playersReady, showExitConfirm, setShowExitConfirm, onExitRoom, onConfirmExit,
    onNameChange, onAvatarChange, readyUsernames = [], isReady = false, onToggleReady, readyInFlight = false,
    isClassroomMode = false, classroomGameMode,
  } = props;
  const t = props.t as T;
  const eduSurfaces = useEduLiveSurfaces();
  const { isAuthenticated, updateProfile } = useAuth();
  const { isOnCrazyGamesPlatform } = useCrazyGames();
  const gameMode = useGameMode();

  // Emotes + ad gate ride the shared socket (no prop threading).
  const socket = useSocketOptional()?.socket ?? null;
  const { emotesByUsername, sendEmote, cooldownActive } = useLobbyEmotes({ socket });
  useLobbyAdGate({ socket });
  useLobbySettingsSync(isClassroomMode ? null : socket, gameCode);
  const hostPick = useLobbySettingsFor(gameCode);

  const [sheet, setSheet] = useState<'howto' | 'chat' | null>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const unread = useChatUnread({ socket, username, open: sheet === 'chat' });
  const wide = useLobbyWide();

  const [isAvatarBuilderOpen, setIsAvatarBuilderOpen] = useState(false);
  const avatarPremium = useAvatarPremium();
  const [currentAvatar, setCurrentAvatar] = useState<CustomAvatarConfig>(() => getOrCreateStoredCustomAvatar());
  const handleAvatarSave = useCallback(async (config: CustomAvatarConfig) => {
    setCurrentAvatar(config);
    onAvatarChange?.(config);
    setIsAvatarBuilderOpen(false);
    // A teacher's practice seat is signed in as the teacher: its look must not become their real avatar.
    if (isPracticeSeatPage()) return;
    setStoredCustomAvatar(config);
    await updateProfile({ avatar_config: config }).catch(() => {});
  }, [onAvatarChange, updateProfile]);
  const openAvatarBuilder = useCallback(() => setIsAvatarBuilderOpen(true), []);
  const handleSelfNameChange = useCallback((name: string) => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== username) onNameChange?.(trimmed);
  }, [username, onNameChange]);

  // Same seat source as the host → the joiner's count can never read 0.
  const seats = useMemo(() => lobbySeats(playersReady, username, readyUsernames), [playersReady, username, readyUsernames]);
  const { ready: readyCount, total: readyTotal } = readyTally(seats);
  // Invites from a joiner still name the room's host: "Dana invited you" is whose game it is.
  const roomHost = seats.find((s) => s.isHost)?.name;

  // How-to-play follows the room: a classroom's teacher-chosen mode (a quiz
  // has no board to teach), otherwise the host's broadcast pick.
  const howToMode: GameModeOption | null = isClassroomMode
    ? (classroomGameMode && classroomGameMode !== VOCAB_QUIZ_MODE ? (classroomGameMode as GameModeOption) : null)
    : (hostPick?.mode ?? ((gameMode || 'classic') as GameModeOption));
  // The host's pick as the same four tiles, read-only: a host switch slides the tint on every phone.
  // Nothing shows until the server answers (no default that flips).
  const pickRow = hostPick && (
    <div data-testid="lobby-host-pick" className={cn(CARD, 'w-full flex flex-col items-center gap-2')}>
      <BattleModeCard readOnly selectedGameMode={hostPick.mode} t={t} className="w-full" />
      <LobbySettingsSummary timerValue={hostPick.timerSeconds / 60} difficulty={hostPick.difficulty} minWordLength={hostPick.minWordLength} t={t} />
    </div>
  );
  const lang = gameLanguage ?? 'en';

  const readyButton = onToggleReady ? (
    <ReadyButton isReady={isReady} onToggle={onToggleReady} inFlight={readyInFlight} t={t} />
  ) : null;
  const status = <LobbyAutoStartStatus readyCount={readyCount} readyTotal={readyTotal} t={t} />;
  const emote = <EmoteTray onEmote={sendEmote} t={t} disabled={cooldownActive} compact />;
  const reactions = <QuickReactions onReact={sendEmote} t={t} disabled={cooldownActive} className="pt-1" />;

  const StudentStage = eduSurfaces.StudentLobby ?? EduStudentLobby;
  const dialogs = (
    <>
      <AvatarBuilderModal
        isOpen={isAvatarBuilderOpen}
        onClose={() => setIsAvatarBuilderOpen(false)}
        onSave={handleAvatarSave}
        initialConfig={currentAvatar}
        premium={avatarPremium}
      />
      {isClassroomMode ? (
        <StudentExitDialog open={showExitConfirm} onOpenChange={setShowExitConfirm} onConfirm={onConfirmExit} t={t} />
      ) : (
      <AlertDialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <AlertDialogContent className="bg-neo-cream text-neo-black border-4 border-neo-black shadow-hard">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black">{t('playerView.exitConfirmation')}</AlertDialogTitle>
            <AlertDialogDescription className="text-neo-black/70 font-bold">{t('playerView.exitWarning')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-neo-cream text-neo-black border-3 border-neo-black shadow-hard-sm font-bold">{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmExit} className="bg-neo-red text-neo-white border-3 border-neo-black shadow-hard-sm font-bold">{t('common.confirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      )}
    </>
  );

  if (isClassroomMode) {
    return (
      <>
        <StudentStage
          username={username}
          avatar={<Avatar customAvatar={currentAvatar} userId={username} size="2xl" className="!w-full !h-full" mood={emotesByUsername[username]?.emote} />}
          onEditAvatar={openAvatarBuilder}
          nameSlot={<ClassroomNameEditor username={username} canEdit={!isAuthenticated} onSave={handleSelfNameChange} t={t} />}
          readySlot={readyButton}
          emoteSlot={emote}
          quickPickSlot={<AvatarQuickPick onPick={handleAvatarSave} onOpenBuilder={openAvatarBuilder} t={t} />}
          isReady={isReady}
          instructionsSlot={howToMode ? <GameInstructions selectedGameMode={howToMode} t={t} defaultOpen={false} lang={lang} /> : null}
          classmates={playersReady
            .map((p) => (typeof p === 'string' ? { username: p } : p))
            .filter((p) => !('isHost' in p && p.isHost))}
          onExit={onExitRoom}
          t={t}
        />
        {dialogs}
      </>
    );
  }

  const roster = (
    <div className={CARD}>
      <PlayerRoster
        players={playersReady}
        username={username}
        gameCode={gameCode}
        maxPlayers={LOBBY_SEATS}
        readyUsernames={readyUsernames}
        t={t}
        variant="guest"
        onSelfAvatarClick={openAvatarBuilder}
        onSelfNameChange={handleSelfNameChange}
        canEditSelfName={!isAuthenticated}
        footer={reactions}
      />
    </div>
  );

  // Everything that is not invite · seats · mode · READY lives in one tray.
  const more = (
    <LobbyMoreMenu t={t} unread={wide ? 0 : unread}>
      {(close) => (
        <>
          {!wide && (
            <LobbyMoreRow testId="more-chat" icon={MessageCircle} label={t('mpUi.lobby.chat')} detail={unread > 0 ? t('mpUi.lobby.chatUnread', { count: unread }) : t('mpUi.lobby.chatHint')} onSelect={() => { close(); setSheet('chat'); }} />
          )}
          {howToMode && <LobbyMoreRow testId="more-howto" icon={CircleHelp} label={t('mpUi.lobby.howToPlay')} onSelect={() => { close(); setSheet('howto'); }} />}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <WaitingGameDock t={t} className="w-full" />
            <QuestGoalChip screen="multiplayer" />
          </div>
        </>
      )}
    </LobbyMoreMenu>
  );

  // DJ Lexi holds the floor while the host sets up: mascot, a quip, the ready pips and the status line.
  const waitingCard = (
    <div data-testid="waiting-status" className={cn(CARD, 'flex flex-col items-center gap-2 text-center')}>
      <div className="w-full max-w-md flex items-center justify-center gap-3">
        {/* MascotRig's idle breathe, CSS-only. */}
        <span className="shrink-0 inline-block neo-mascot-idle">
          <DJMascot size="xs" className="!w-[min(calc(88px*var(--mp-u,1)),10vh)] !h-[min(calc(88px*var(--mp-u,1)),10vh)] min-h-12 min-w-12 shrink-0 -rotate-3 rounded-neo-lg border-3 border-neo-black shadow-hard overflow-hidden" alt="" />
        </span>
        <LobbyQuip t={t} className="min-w-0 rounded-neo border-2 border-neo-black bg-neo-cream px-3 py-1.5 text-start font-neo-body text-[length:calc(13px*var(--mp-u,1))] max-[719px]:text-sm font-bold leading-snug text-neo-black shadow-hard-sm rotate-1" />
      </div>
      {/* The shared status line truncates to one line; here it has room to wrap. */}
      <div className="min-w-0 max-w-md flex flex-col items-center gap-2 [&_p]:whitespace-normal [&_p]:line-clamp-3 [&_p]:text-neo-white/85 edu-sky:[&_p]:text-edu-ink/85 [&_p]:font-bold [&_p]:text-[length:calc(15px*var(--mp-u,1))]">
        <ReadyMeter seats={seats} meId={username} />
        {status}
      </div>
    </div>
  );

  const invite = (
    <LobbyInviteHero gameCode={gameCode} hostName={roomHost} t={t} emphasis="quiet" utmSource="joiner-lobby" />
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full text-neo-white edu-sky:text-edu-ink relative lg:max-w-[calc(1280px*var(--mp-u,1))] lg:mx-auto">
      <header className="shrink-0 border-b-2 border-neo-black/70">
        <MpHudBar
          className="grid-cols-[auto_1fr_auto]"
          start={<LobbyExitButton onPress={onExitRoom} t={t} />}
          center={
            gameLanguage ? (
              <span className="inline-flex items-center gap-1.5 h-10 px-3 rounded-neo border-2 border-neo-black bg-neo-navy-light edu-sky:bg-edu-surface shadow-hard-sm min-w-0">
                <span aria-hidden="true" className="text-base leading-none">{languageFlag(gameLanguage)}</span>
                <span data-testid="lobby-language-name" className="truncate text-xs max-[719px]:text-sm font-bold uppercase tracking-wider text-neo-lime edu-sky:text-edu-lime-ink max-[419px]:sr-only">{t(languageLabelKey(gameLanguage))}</span>
              </span>
            ) : null
          }
          end={more}
        />
      </header>

      <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {wide ? (
          <div className="flex flex-col flex-1 min-h-0">
            <DesktopLobbyLayout
              leftContent={
                <>
                  {waitingCard}
                  {roster}
                  {pickRow}
                </>
              }
              rightContent={
                <div data-testid="desktop-chat-area" className="flex-1 min-h-0 flex flex-col gap-4">
                  <InviteCard gameCode={gameCode} hostName={roomHost} utmSource="joiner-lobby" t={props.t} />
                  <section className="flex-1 min-h-28 flex flex-col overflow-hidden rounded-neo-lg border-3 border-neo-black bg-neo-navy-light/70 edu-sky:bg-edu-surface/70 shadow-hard">
                    <h2 className="shrink-0 px-4 py-2 border-b-2 border-neo-black font-neo-display text-sm font-bold uppercase tracking-wider text-neo-white/80 edu-sky:text-edu-ink/80">
                      {t('mpUi.lobby.chat')}
                    </h2>
                    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain">
                      <LobbyChatPanel username={username} isHost={false} gameCode={gameCode} t={t} crazyGames={isOnCrazyGamesPlatform} />
                    </div>
                  </section>
                </div>
              }
            />
            {readyButton && (
              <div className="shrink-0 px-6 py-3">
                <div className="mx-auto w-full max-w-[480px] tv:max-w-[720px]">{readyButton}</div>
              </div>
            )}
          </div>
        ) : (
          <div data-testid="lobby-phone" className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col gap-3 px-3 py-3 w-full max-w-[600px] mx-auto">
              {invite}
              {waitingCard}
              {roster}
              {pickRow}
            </div>
            {readyButton && (
              <div className="shrink-0 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                <div className="max-w-[600px] mx-auto">{readyButton}</div>
              </div>
            )}
          </div>
        )}
      </main>

      {isOnCrazyGamesPlatform && (
        <div data-testid="lobby-ad-slot" className="w-full shrink-0 flex justify-center py-1">
          <CrazyGamesBanner size="320x50" />
        </div>
      )}

      {howToMode && <HowToPlaySheet open={sheet === 'howto'} onClose={closeSheet} mode={howToMode} lang={lang} t={t} />}
      {!wide && (
        <ChatSheet open={sheet === 'chat'} onClose={closeSheet} t={t}>
          <LobbyChatPanel username={username} isHost={false} gameCode={gameCode} t={t} crazyGames={isOnCrazyGamesPlatform} />
        </ChatSheet>
      )}
      {dialogs}
    </div>
  );
};

/** The classroom stage's name line (guest rename). The public lobby renames on the seat. */
function ClassroomNameEditor({ username, canEdit, onSave, t }: { username: string; canEdit: boolean; onSave: (name: string) => void; t: T }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(username);
  const save = () => {
    onSave(value);
    setEditing(false);
  };
  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <input
          data-testid="name-edit-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={20}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') setEditing(false);
          }}
          className="bg-white/10 edu-sky:bg-edu-ink/10 text-neo-cream edu-sky:text-edu-ink border-2 border-neo-black rounded-neo px-3 py-1.5 text-lg font-black focus:outline-hidden focus:ring-2 focus:ring-neo-cyan w-full max-w-[200px]"
        />
        <button type="button" data-testid="name-save-button" onClick={save} aria-label={t('common.save')} className="w-8 h-8 flex items-center justify-center bg-neo-lime border-2 border-neo-black rounded-neo shadow-hard-sm shrink-0">
          <Check className="w-4 h-4 text-neo-black" />
        </button>
        <button type="button" onClick={() => { setEditing(false); setValue(username); }} aria-label={t('common.cancel')} className="w-8 h-8 flex items-center justify-center bg-white/10 edu-sky:bg-edu-ink/10 border-2 border-neo-black rounded-neo shrink-0">
          <X className="w-4 h-4 text-neo-cream edu-sky:text-edu-ink" />
        </button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <h2 className="text-xl font-black text-neo-cream edu-sky:text-edu-ink truncate">{username}</h2>
      {canEdit && (
        <button
          type="button"
          data-testid="edit-name-button"
          onClick={() => { setValue(username); setEditing(true); }}
          className="shrink-0 w-7 h-7 rounded-full bg-white/10 edu-sky:bg-edu-ink/10 hover:bg-white/20 edu-sky:hover:bg-edu-ink/20 border-[2px] border-neo-cream edu-sky:border-edu-line text-neo-cream edu-sky:text-edu-ink flex items-center justify-center transition-colors"
          aria-label={t('playerView.editName')}
        >
          <Pencil className="w-3.5 h-3.5 text-neo-cream edu-sky:text-edu-ink" />
        </button>
      )}
    </div>
  );
}

export default memo(PlayerWaitingView);
