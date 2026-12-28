'use client';

import React, { useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, KeyRound, LayoutList, Plus } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNetworkState } from '@/hooks/useNetworkState';
import CrazyGamesFriendsStrip from '@/components/multiplayer/CrazyGamesFriendsStrip';
import { PopIn } from '@/components/motion/PopIn';
import { useSkipAnimations } from '@/components/motion/AdaptiveMotion';
import { cn } from '@/lib/utils';
import type { ActiveRoom, Language } from '@/shared/types/game';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { EntryIdentity } from './entry/EntryIdentity';
import { CodeEntry } from './entry/CodeEntry';
import { ArenaList } from './entry/ArenaList';
import { EntryChoices, trackEntryChoice } from './entry/EntryChoices';
import { EntryLivePulse } from './entry/EntryLivePulse';
import { Blast3dCard } from './entry/Blast3dCard';

export interface RoomListViewProps {
  activeRooms: ActiveRoom[];
  roomsLoading: boolean;
  onRefreshRooms: () => void;
  onRoomClick: (room: ActiveRoom) => void;
  /** CREATE ROOM: the full create sheet (language, visibility, name). */
  onCreateRoom: () => void;
  /** PLAY NOW: quick play (join a compatible room or host one, bots fill). */
  onQuickPlay?: () => void;
  isQuickPlayLoading?: boolean;
  /** PLAY WITH FRIENDS: a private room in one tap. */
  onPlayWithFriends?: () => void;
  isFriendsLoading?: boolean;
  joiningRoomCode?: string | null;
  /** JOIN BY CODE — the same join path an invite link takes. */
  onJoinCode?: (code: string) => void;
  /** A join (code / quick play / room) is in flight. */
  isJoining?: boolean;
  roomFetchTimedOut?: boolean;
  isAuthenticated?: boolean;
  displayName?: string;
  profileAvatar?: CustomAvatarConfig | null;
  /** Ranked queue control (secondary). */
  rankedSlot?: ReactNode;
  roomLanguage: Language;
  onRoomLanguageChange: (language: Language) => void;
}

const noop = () => {};

const QUIET_LINK =
  'inline-flex min-h-11 tv:min-h-16 items-center gap-1.5 rounded-neo px-2.5 font-neo-display text-sm tv:text-xl font-bold text-neo-cyan underline-offset-4 decoration-2 transition-colors hover:text-neo-lime hover:underline focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-lime disabled:cursor-not-allowed disabled:opacity-60';

/**
 * The MP entry body (redesign 2026-12): ONE hierarchy, read top to bottom.
 *
 * 1. Hero: who you are (identity), who is here (live pulse), and the TWO big
 *    choices — PLAY NOW and PLAY WITH FRIENDS.
 * 2. Quiet links: "Have a code?" opens the code boxes in place; CREATE ROOM
 *    opens the full sheet; on phones "Browse open games" scrolls to the list.
 * 3. The featured game: Blast 3D, a party room of its own.
 * 4. Open games: below the hero on phones (the body scrolls in its region),
 *    the right column on desktop/TV.
 *
 * The module path is kept because the MultiplayerFlow.* guard tests mock it.
 */
const RoomListView: React.FC<RoomListViewProps> = ({
  activeRooms,
  roomsLoading,
  onRefreshRooms,
  onRoomClick,
  onCreateRoom,
  onQuickPlay = noop,
  isQuickPlayLoading = false,
  onPlayWithFriends = noop,
  isFriendsLoading = false,
  joiningRoomCode = null,
  onJoinCode,
  isJoining = false,
  roomFetchTimedOut = false,
  isAuthenticated = false,
  displayName = '',
  profileAvatar = null,
  rankedSlot,
  roomLanguage,
  onRoomLanguageChange,
}) => {
  const { t, dir } = useLanguage();
  // Same offline guard as the two choices: a tap that cannot work stays inert.
  const { online } = useNetworkState();
  const still = useSkipAnimations();
  const [codeOpen, setCodeOpen] = useState(false);
  const codeId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const openCount = activeRooms.length;

  const toggleCode = () => {
    if (!codeOpen) trackEntryChoice('code');
    setCodeOpen((open) => !open);
  };

  const browse = () => {
    trackEntryChoice('browse');
    listRef.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div
      dir={dir}
      data-testid="entry-body"
      className="mx-auto flex flex-1 w-full max-w-6xl tv:max-w-[1640px] flex-col gap-5 px-4 py-3 lg:h-full lg:min-h-0 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8 lg:px-8 lg:py-6 desktop-short:py-3 tv:gap-12"
    >
      <div
        data-testid="entry-hero"
        className="flex shrink-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:justify-center-safe lg:p-1 tv:gap-5"
      >
        <EntryIdentity isAuthenticated={isAuthenticated} displayName={displayName} profileAvatar={profileAvatar} />
        <EntryLivePulse rooms={activeRooms} loading={roomsLoading} />
        <EntryChoices
          onPlayNow={onQuickPlay}
          onPlayWithFriends={onPlayWithFriends}
          playNowBusy={isQuickPlayLoading}
          friendsBusy={isFriendsLoading}
        />

        <PopIn index={2} delay={0.05} className="flex flex-wrap items-center justify-center gap-x-1 lg:justify-start">
          {onJoinCode && (
            <button
              type="button"
              data-testid="entry-code-toggle"
              aria-expanded={codeOpen}
              aria-controls={codeOpen ? codeId : undefined}
              onClick={toggleCode}
              className={QUIET_LINK}
            >
              <KeyRound aria-hidden="true" className="h-4 w-4 tv:h-6 tv:w-6" />
              {t('mpUi.entry.haveCode')}
              <ChevronDown
                aria-hidden="true"
                className={cn('h-4 w-4 transition-transform duration-200 motion-reduce:transition-none', codeOpen && 'rotate-180')}
              />
            </button>
          )}
          <button
            type="button"
            data-testid="entry-create-link"
            onClick={
              online
                ? () => {
                    trackEntryChoice('create');
                    onCreateRoom();
                  }
                : undefined
            }
            disabled={!online}
            className={QUIET_LINK}
          >
            <Plus aria-hidden="true" className="h-4 w-4 tv:h-6 tv:w-6" />
            {t('mpUi.entry.create')}
          </button>
          {openCount > 0 && (
            <button type="button" data-testid="entry-browse-link" onClick={browse} className={cn(QUIET_LINK, 'lg:hidden')}>
              <LayoutList aria-hidden="true" className="h-4 w-4" />
              {t('mpUi.entry.browseRooms')}
              <span className="rounded-full border-2 border-neo-cyan px-1.5 text-xs leading-4">{openCount}</span>
            </button>
          )}
        </PopIn>

        {onJoinCode && codeOpen && (
          <PopIn id={codeId}>
            <CodeEntry autoFocus onSubmit={onJoinCode} busy={isJoining && !joiningRoomCode} />
          </PopIn>
        )}
        <Blast3dCard />
        <CrazyGamesFriendsStrip />
        {rankedSlot}
      </div>

      <div
        ref={listRef}
        id="entry-open-games"
        data-testid="entry-open-games"
        className="flex flex-1 scroll-mt-3 flex-col lg:h-full lg:min-h-0"
      >
        <ArenaList
          className="flex-1 lg:h-full"
          rooms={activeRooms}
          loading={roomsLoading}
          joiningRoomCode={joiningRoomCode}
          onRoomClick={onRoomClick}
          onRefresh={onRefreshRooms}
          fetchTimedOut={roomFetchTimedOut}
          language={roomLanguage}
          onLanguageChange={onRoomLanguageChange}
        />
      </div>
    </div>
  );
};

export default RoomListView;
