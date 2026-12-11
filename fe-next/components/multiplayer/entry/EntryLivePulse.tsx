'use client';

import { useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import AvatarStack from '@/components/multiplayer/AvatarStack';
import type { ActiveRoom, RoomPlayerAvatar } from '@/shared/types/game';

const FACES = 5;

interface EntryLivePulseProps {
  /** The socket-fed open-room list the arenas show: no extra request. */
  rooms: ActiveRoom[];
  /** The first list has not arrived yet. */
  loading?: boolean;
}

/**
 * "Who is here right now": a live dot, the head count across every open room
 * in every language, and a few of their faces. With nobody around it says so
 * with a wink instead of a zero. It holds its height while the first list
 * loads, so nothing under it moves when the count lands.
 */
export function EntryLivePulse({ rooms, loading = false }: EntryLivePulseProps) {
  const { t } = useLanguage();
  const { players, faces } = useMemo(() => {
    let count = 0;
    const seen: RoomPlayerAvatar[] = [];
    for (const room of rooms) {
      count += room.playerCount || 0;
      for (const face of room.playerAvatars ?? []) if (seen.length < FACES) seen.push(face);
    }
    return { players: count, faces: seen };
  }, [rooms]);

  const pending = loading && rooms.length === 0;
  const live = players > 0;

  return (
    <div
      data-testid="entry-live-pulse"
      aria-hidden={pending ? true : undefined}
      className="flex min-h-8 tv:min-h-12 items-center justify-center gap-2 px-1 lg:justify-start"
    >
      {pending ? null : (
        <>
          <span aria-hidden="true" className="relative flex h-2.5 w-2.5 tv:h-4 tv:w-4 shrink-0">
            {live && (
              <span data-testid="entry-live-dot-ping" className="absolute inset-0 rounded-full bg-neo-lime opacity-75 motion-safe:animate-ping" />
            )}
            <span className={live ? 'relative h-full w-full rounded-full bg-neo-lime' : 'relative h-full w-full rounded-full bg-neo-cream/50'} />
          </span>
          {live && faces.length > 0 && <AvatarStack avatars={faces} totalCount={faces.length} maxVisible={FACES} size="sm" />}
          <span
            key={players}
            className="font-neo-display text-sm tv:text-2xl font-bold text-neo-cream animate-mp-bump"
          >
            {live ? t('mpUi.entry.playingNow', { count: players }) : t('mpUi.entry.liveQuiet')}
          </span>
        </>
      )}
    </div>
  );
}
