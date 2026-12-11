'use client';

import { LOBBY_EMOTES, type LobbyEmoteId } from '@/lib/lobby/lobbyEmotes';
import { cn } from '@/lib/utils';

type T = (path: string, params?: Record<string, string | number>) => string;

interface QuickReactionsProps {
  onReact: (id: LobbyEmoteId) => void;
  t: T;
  /** The send cooldown: the whole row rests. */
  disabled?: boolean;
  className?: string;
}

/**
 * One-tap reactions under the seats. Always in view (no tray to open first):
 * a tap flings the emoji over your own seat for the whole room to see.
 * 44px targets; press is a spring-free CSS nudge, so reduced motion costs nothing.
 */
export function QuickReactions({ onReact, t, disabled = false, className }: QuickReactionsProps) {
  return (
    <div
      role="group"
      aria-label={t('mpUi.lobby.reactions')}
      data-testid="quick-reactions"
      className={cn('flex flex-wrap items-center justify-center gap-1.5', disabled && 'opacity-60', className)}
    >
      {LOBBY_EMOTES.map((e) => (
        <button
          key={e.id}
          type="button"
          disabled={disabled}
          aria-label={t(e.labelKey)}
          title={t(e.labelKey)}
          onClick={() => onReact(e.id)}
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-full border-[2px] border-neo-cream/40 bg-neo-navy-light text-2xl leading-none',
            'transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:hover:rotate-6 active:scale-90',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-pink disabled:cursor-not-allowed disabled:hover:translate-y-0',
          )}
        >
          <span aria-hidden="true" className="select-none">{e.emoji}</span>
        </button>
      ))}
    </div>
  );
}
