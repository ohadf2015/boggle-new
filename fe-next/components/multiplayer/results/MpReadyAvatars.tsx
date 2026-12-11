'use client';

import { memo } from 'react';
import { Check } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { AdaptiveMotion } from '@/components/motion/AdaptiveMotion';
import { MOTION } from '@/components/motion/tokens';
import { cn } from '@/lib/utils';
import type { ReadyRosterEntry } from './mpResultsLive';

type TFn = (key: string, params?: Record<string, string | number>) => string;

/** Seats shown before the rest fold into "+N" (a phone row beside the next-mode chip). */
const MAX_SEATS = 5;

export interface MpReadyAvatarsProps {
  players: ReadyRosterEntry[];
  ready: number;
  total: number;
  t: TFn;
  className?: string;
}

/** I always keep a seat, so my own "I'm in" lights up where I can see it. */
function pickSeats(players: ReadyRosterEntry[]): ReadyRosterEntry[] {
  if (players.length <= MAX_SEATS) return players;
  const head = players.slice(0, MAX_SEATS);
  if (head.some((p) => p.isMe)) return head;
  const me = players.find((p) => p.isMe);
  return me ? [...players.slice(0, MAX_SEATS - 1), me] : head;
}

/**
 * Who is in for the next round, live: one small avatar per player that lights
 * up (lime ring, check, a pop) the moment they ready. Dim until then.
 */
function MpReadyAvatarsImpl({ players, ready, total, t, className }: MpReadyAvatarsProps) {
  if (total === 0 || players.length === 0) return null;
  const seats = pickSeats(players);
  const more = players.length - seats.length;
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="mp-ready-avatars"
      className={cn('min-w-0 flex items-center gap-[calc(6px*var(--mp-u,1))]', className)}
    >
      <ul className="flex items-center -space-x-1.5 rtl:space-x-reverse">
        {seats.map((p) => (
          <li
            key={p.username}
            data-testid="mp-ready-seat"
            data-ready={String(p.ready)}
            aria-label={t(p.ready ? 'mpUi.results.playerReady' : 'mpUi.results.playerWaiting', { name: p.username })}
            title={p.username}
            className="relative shrink-0"
          >
            <AdaptiveMotion.span
              key={p.ready ? 'in' : 'out'}
              initial={p.ready ? { scale: 1.35, y: -4 } : false}
              animate={{ scale: 1, y: 0 }}
              transition={MOTION.pop}
              className={cn(
                'block rounded-full border-2 bg-neo-navy-light w-[calc(30px*var(--mp-u,1))] h-[calc(30px*var(--mp-u,1))] overflow-hidden',
                p.ready ? 'border-neo-lime' : 'border-neo-cream/40 opacity-45 grayscale',
              )}
            >
              <Avatar avatarImage={p.avatar?.avatarImage} customAvatar={p.avatar?.customAvatar ?? null} userId={p.username} pixelSize={26} disableEffects />
            </AdaptiveMotion.span>
            {p.ready && (
              <Check aria-hidden="true" className="absolute -bottom-1 -end-1 w-3.5 h-3.5 rounded-full border border-neo-black bg-neo-lime text-neo-black p-px" />
            )}
          </li>
        ))}
      </ul>
      {more > 0 && (
        <span data-testid="mp-ready-more" className="shrink-0 text-[calc(11px*var(--mp-u,1))] font-bold tabular-nums text-neo-white/70">
          +{more}
        </span>
      )}
      <span className="min-w-0 truncate text-[calc(11px*var(--mp-u,1))] font-bold uppercase tracking-wide text-neo-white/70 tabular-nums">
        {t('mpUi.results.readyCount', { ready, total })}
      </span>
    </div>
  );
}

export const MpReadyAvatars = memo(MpReadyAvatarsImpl);
MpReadyAvatars.displayName = 'MpReadyAvatars';
