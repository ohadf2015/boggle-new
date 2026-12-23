'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import { trackGrowthEvent, trackSignupPromptClicked } from '@/utils/growthTracking';
import { useSocketOptional } from '@/utils/SocketContext';
import { getSession } from '@/utils/session';
import { rememberSignInRoom } from '@/lib/multiplayer/signInReturn';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

type TFn = (key: string, params?: Record<string, string | number>) => string;

const SURFACE = 'mp_results_line';
const SHOWN_KEY = 'lexiclash_mp_signup_line_shown';

/** True the first time in this tab session, so the count compares with the old sheet's. */
function firstShowing(): boolean {
  try {
    if (sessionStorage.getItem(SHOWN_KEY)) return false;
    sessionStorage.setItem(SHOWN_KEY, '1');
  } catch { /* storage blocked */ }
  return true;
}

export interface MpSignupLineProps {
  /** The score on my card, so the two never disagree. */
  score: number;
  /** MP game of the session, for the shown event. */
  sessionGame: number;
  /** False while laid out but hidden, so its reveal moves nothing. */
  seen: boolean;
  /** The sign-up box the player opened: the caller holds the countdown while it is up. */
  onOpenChange: (open: boolean) => void;
  t: TFn;
}

/** A guest's one sign-up ask on multiplayer results: a line under their card. It leaves with the screen. */
export function MpSignupLine({ score, sessionGame, seen, onOpenChange, t }: MpSignupLineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRef(false);
  const [open, setOpen] = useState(false);
  const socket = useSocketOptional()?.socket;

  const setAuth = useCallback((next: boolean) => {
    setOpen(next);
    onOpenChange(next);
  }, [onOpenChange]);

  // Signing up drops the connection: the room keeps this player's seat and host role meanwhile.
  useEffect(() => {
    if (!open || !socket) return undefined;
    socket.emit('signingIn', { active: true });
    rememberSignInRoom(getSession()?.gameCode);
    return () => {
      if (socket.connected) socket.emit('signingIn', { active: false });
      rememberSignInRoom(null);
    };
  }, [open, socket]);

  useEffect(() => {
    const el = ref.current;
    if (!seen || !el || typeof IntersectionObserver === 'undefined') return undefined;
    // On a short phone the line starts below the fold: only a line the player could read counts as shown.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || shown.current) return;
      shown.current = true;
      io.disconnect();
      if (firstShowing()) trackGrowthEvent('signup_prompt_shown', { source: SURFACE, surface: SURFACE, trigger: SURFACE, mpSessionGame: sessionGame });
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, sessionGame]);

  return (
    <div
      ref={ref}
      data-testid="mp-signup-line"
      onPointerDown={(e) => e.stopPropagation()}
      className={cn('w-full flex items-center gap-3 px-1 min-h-11', !seen && 'invisible')}
    >
      <p className="min-w-0 flex-1 font-neo-body font-bold leading-snug text-neo-cream text-[calc(13px*var(--mp-u,1))]">
        {score > 0 ? t('mpUi.results.signupLine', { score }) : t('mpUi.results.signupLineNoScore')}
      </p>
      <button
        type="button"
        onClick={() => {
          trackSignupPromptClicked(SURFACE);
          setAuth(true);
        }}
        className="shrink-0 min-h-11 px-3 rounded-neo border-2 border-neo-black bg-neo-cream text-neo-black shadow-hard-sm font-neo-display font-bold text-[calc(13px*var(--mp-u,1))] active:translate-y-0.5 active:shadow-none"
      >
        {t('auth.signUp')}
      </button>
      {open && <AuthModal isOpen onClose={() => setAuth(false)} initialMode="signup" keepEmail />}
    </div>
  );
}
