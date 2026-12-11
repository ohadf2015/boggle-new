'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { Crown, Sparkles } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { cn } from '@/lib/utils';
import type { Avatar as AvatarType, PresenceStatus } from '@/shared/types/game';
import { FogCountdown } from './FogCountdown';
import type { WheelRushFind } from './useWheelRushSocket';

type T = (key: string, params?: Record<string, string | number>) => string;

export interface LiveStripPlayer {
  username: string;
  score: number;
  avatar?: AvatarType;
  presenceStatus?: PresenceStatus;
}

interface Props {
  leaderboard: readonly LiveStripPlayer[];
  username: string;
  fogActive: boolean;
  fogEndsAt: number;
  lastFind: WheelRushFind | null;
  t: T;
}

const SHOWN = 3;
const FIND_MS = 2400;

/** The top of the room, with me always on it. */
function visibleRows(board: readonly LiveStripPlayer[], username: string) {
  const sorted = [...board].sort((a, b) => b.score - a.score || a.username.localeCompare(b.username));
  const top = sorted.slice(0, SHOWN);
  if (!top.some(p => p.username === username)) {
    const me = sorted.find(p => p.username === username);
    if (me) top[SHOWN - 1] = me;
  }
  return { rows: top, hidden: Math.max(0, sorted.length - top.length) };
}

/** MP Word Wheel's social layer: the room's live standings and other players' finds as they land. */
export function MpWheelLiveStrip({ leaderboard, username, fogActive, fogEndsAt, lastFind, t }: Props) {
  const reduced = useReducedMotion() ?? false;
  const { rows, hidden } = useMemo(() => visibleRows(leaderboard, username), [leaderboard, username]);
  const leader = rows[0];

  const [find, setFind] = useState<WheelRushFind | null>(null);
  useEffect(() => {
    if (!lastFind) return undefined;
    setFind(lastFind);
    const id = setTimeout(() => setFind(cur => (cur?.id === lastFind.id ? null : cur)), FIND_MS);
    return () => clearTimeout(id);
  }, [lastFind]);

  return (
    <div data-testid="mp-wheel-live" className="relative w-full shrink-0">
      <div className="flex h-9 items-center justify-center gap-1.5">
        {rows.map(p => {
          const me = p.username === username;
          const away = p.presenceStatus ? p.presenceStatus !== 'active' : false;
          return (
            <m.div
              key={p.username}
              layout={!reduced}
              data-testid={`mp-wheel-player-${p.username}`}
              data-me={me ? 'true' : undefined}
              className={cn(
                'flex min-w-0 max-w-[40%] items-center gap-1.5 rounded-full border-2 border-neo-black py-0.5 ps-0.5 pe-2.5 shadow-[0_2px_0_rgb(var(--neo-black))]',
                me ? 'bg-neo-lime text-neo-black' : 'bg-neo-navy-light text-neo-white',
              )}
            >
              <span className={cn('relative shrink-0 rounded-full', away && 'opacity-50')}>
                <Avatar pixelSize={22} userId={p.username} customAvatar={p.avatar?.customAvatar} avatarImage={p.avatar?.avatarImage} disableEffects className="rounded-full" />
              </span>
              {leader?.username === p.username && p.score > 0 && !fogActive && <Crown className="h-3 w-3 shrink-0 text-neo-yellow" aria-hidden />}
              <span dir="auto" translate="no" className="notranslate min-w-0 truncate font-neo-display text-xs font-bold">{p.username}</span>
              {fogActive && !me ? (
                <span aria-hidden className="font-neo-display text-xs font-black tracking-wider text-neo-cyan">???</span>
              ) : (
                <m.span
                  key={p.score}
                  translate="no"
                  className="notranslate font-neo-display text-sm font-black tabular-nums"
                  initial={reduced ? false : { scale: 1.35 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                >
                  {p.score}
                </m.span>
              )}
            </m.div>
          );
        })}
        {hidden > 0 && (
          <span data-testid="mp-wheel-more" dir="ltr" className="shrink-0 font-neo-display text-xs font-bold text-neo-cream/70">+{hidden}</span>
        )}
      </div>

      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-full z-30 mt-1 flex justify-center">
        <AnimatePresence>
          {find ? (
            <m.div
              key={find.id}
              data-testid="mp-wheel-find"
              className="flex items-center gap-2 rounded-full border-2 border-neo-black bg-neo-cyan px-3 py-1 text-neo-black shadow-[0_2px_0_rgb(var(--neo-black))]"
              initial={reduced ? false : { y: -6, scale: 0.9 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              {find.firstFinder && <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden />}
              <span dir="auto" translate="no" className="notranslate font-neo-display text-xs font-bold">
                {t(find.firstFinder ? 'wheel.rush.liveFindFirst' : 'wheel.rush.liveFind', { name: find.by })}
              </span>
              <span aria-hidden className="flex gap-0.5">
                {Array.from({ length: find.length }, (_, i) => (
                  <span key={i} data-testid="mp-wheel-find-tile" className="h-3 w-2.5 rounded-[2px] border border-neo-black bg-neo-cream" />
                ))}
              </span>
            </m.div>
          ) : fogActive ? (
            <div key="fog" className="flex items-center gap-2 font-neo-display text-xs font-bold text-neo-cyan">
              <span className={cn('inline-block h-1.5 w-1.5 rounded-full bg-neo-cyan', !reduced && 'animate-pulse')} />
              {t('wheel.rush.fogActive')}
              <FogCountdown endsAt={fogEndsAt} />
            </div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
