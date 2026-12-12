/**
 * MultiplayerSignupSheet — Non-intrusive bottom sheet for MP guest signup
 *
 * Slides up from the bottom of the results page showing accumulated stats
 * with protection-framed CTA. Does NOT block interaction with results.
 * Hidden on CrazyGames platform (controlled by parent hook).
 */

'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Shield, Trophy, TrendingUp, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/utils/ThemeContext';
import { cn } from '@/lib/utils';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { OAuthButtonGroup } from './shared';
import { GsiClientPreloader } from './GsiClientPreloader';
import { useOAuthSignIn } from './hooks/useOAuthSignIn';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { yieldToPaint } from '@/lib/perf/yieldToPaint';
import type { AccumulatedStats } from '@/hooks/useMultiplayerSignupNudge';

interface MultiplayerSignupSheetProps {
  isOpen: boolean;
  onClose: () => void;
  stats: AccumulatedStats;
  /**
   * Measured height (px) of the fixed StickyReadyBar this sheet must clear.
   * The sheet is a preceding sibling of the container that publishes
   * `--mp-results-cta-h`, so it can't inherit that var — the parent passes
   * the height in directly. 0/undefined → Tailwind fallback class governs the
   * pre-measure frame.
   */
  bottomOffset?: number;
}

// Gap (px) between the sheet's bottom edge and the top of the sticky bar.
const SHEET_BAR_GAP = 8;

/**
 * Hide the sheet in this click, then run `onClose` after the browser can paint.
 *
 * React flushes onClick setState before paint. dismissNudge writes the signup
 * funnel and clears the nudge, which re-renders the whole results tree. On
 * /es/multiplayer that flush was the Growth Radar slow click (median 6032ms):
 * the tracker only counts a response once the DOM actually changes, and a
 * handler that blocks for seconds answers late. A style hide here is the
 * response; the teardown waits for the next frame.
 */
function dismissSheetAfterPaint(from: EventTarget | null, sheet: HTMLElement | null, onClose: () => void) {
  const el = from instanceof HTMLElement ? from : null;
  const node = (el?.closest('[data-testid="mp-signup-sheet"]') as HTMLElement | null) ?? sheet;
  if (node) {
    node.style.display = 'none';
    node.setAttribute('hidden', '');
  }
  yieldToPaint(onClose);
}

export const MultiplayerSignupSheet: React.FC<MultiplayerSignupSheetProps> = ({
  isOpen,
  onClose,
  stats,
  bottomOffset = 0,
}) => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { isOnCrazyGamesPlatform } = useCrazyGames();
  const isDarkMode = theme === 'dark';

  const { signIn, loadingProvider, error } = useOAuthSignIn({
    analyticsSource: 'mp_sheet',
    onSuccess: () => {
      trackGrowthEvent('guest_conversion', {
        trigger: 'mp_signup_sheet',
        mpSessionGame: stats.mpGamesThisSession,
        totalWords: stats.totalWords,
        totalScore: stats.totalScore,
      });
    },
  });

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const dismissedRef = useRef(false);
  const requestDismiss = useCallback((from: EventTarget | null) => {
    dismissedRef.current = true;
    dismissSheetAfterPaint(from, sheetRef.current, onClose);
  }, [onClose]);

  // Non-modal by design (doesn't block interaction with results), but still
  // dismissible via Escape like its visible close affordances (X, "maybe later").
  useEffect(() => {
    if (!isOpen || isOnCrazyGamesPlatform) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestDismiss(sheetRef.current);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isOnCrazyGamesPlatform, requestDismiss]);

  // Clear framer transform after settle — GSI anti-clickjacking ignores clicks
  // when any ancestor still has a CSS transform (t_375bffc3).
  const [motionSettled, setMotionSettled] = useState(false);
  useEffect(() => {
    if (!isOpen) setMotionSettled(false);
  }, [isOpen]);

  if (isOnCrazyGamesPlatform) return null;
  // Already hidden in the click. Skip the spring exit so the results tree
  // teardown cannot paint the sheet back in.
  if (dismissedRef.current && !isOpen) return <GsiClientPreloader />;

  return (
    <>
      <GsiClientPreloader />
      <AnimatePresence>
      {isOpen && (
        <m.div
          ref={sheetRef}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          onAnimationComplete={() => setMotionSettled(true)}
          style={{
            // Sit ABOVE the fixed sticky ready-bar (measured at runtime) so the
            // OAuth buttons never hide behind it. undefined → Tailwind fallback.
            bottom: bottomOffset > 0 ? bottomOffset + SHEET_BAR_GAP : undefined,
            // Never overflow the top of short phones — the inner block scrolls.
            maxHeight:
              bottomOffset > 0
                ? `calc(100dvh - ${bottomOffset + SHEET_BAR_GAP + 12}px)`
                : undefined,
            // Drop transform after enter so GSI iframe is clickable.
            ...(motionSettled ? { transform: 'none' } : {}),
          }}
          className={cn(
            // z-[120] above shared Dialog / share modal z-90 (t_375bffc3).
            'fixed inset-x-0 z-[120] bottom-[calc(9rem+0.5rem)] max-h-[calc(100dvh-11rem)]',
            // overflow-visible: do not clip/obscure the GSI iframe (anti-clickjacking).
            'flex flex-col rounded-2xl border-3 border-black overflow-visible',
            'shadow-hard-lg md:max-w-lg md:mx-auto max-w-[calc(100%-1.5rem)] mx-auto',
            isDarkMode ? 'bg-neo-navy-light' : 'bg-white',
          )}
          role="region"
          aria-label={t('auth.mpSignup.title')}
          data-testid="mp-signup-sheet"
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1 shrink-0">
            <div className={cn(
              'w-10 h-1.5 rounded-full',
              isDarkMode ? 'bg-gray-600' : 'bg-gray-300',
            )} />
          </div>

          {/* Close button */}
          <button
            type="button"
            onClick={(e) => requestDismiss(e.currentTarget)}
            className={cn(
              'absolute top-3 inset-e-3 p-1.5 rounded-full transition-colors',
              isDarkMode ? 'text-gray-400 hover:text-gray-200 hover:bg-neo-navy-elevated' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100',
            )}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>

          <div className="px-5 pb-5 pt-1 max-w-md mx-auto w-full flex-1 min-h-0 overflow-y-auto overscroll-contain">
            {/* Stats summary — the accumulated value at risk. Gold neo panel:
                hard shadow + solid black border = the on-brand "loud" hook. */}
            <div className={cn(
              'flex items-center gap-3 p-3.5 rounded-xl mb-5 border-3 border-black shadow-hard',
              isDarkMode
                ? 'bg-gradient-to-br from-amber-500/25 to-amber-600/10'
                : 'bg-gradient-to-br from-amber-100 to-amber-50',
            )}>
              {/* Shield in a gold chip with a soft pulse to draw the eye */}
              <div className="relative shrink-0">
                <span className="absolute inset-0 rounded-lg bg-neo-yellow/40 animate-ping" aria-hidden />
                <div className="relative flex items-center justify-center w-11 h-11 rounded-lg bg-neo-yellow border-2 border-black shadow-hard-sm">
                  <Shield className="text-neo-black" size={22} strokeWidth={2.5} />
                </div>
              </div>
              <div className="min-w-0">
                <p className={cn(
                  'text-[15px] leading-tight font-black font-neo-display',
                  isDarkMode ? 'text-amber-200' : 'text-amber-800',
                )}>
                  {t('auth.mpSignup.statsAtRisk', {
                    words: stats.totalWords,
                    games: stats.mpGamesThisSession,
                  })}
                </p>
                <p className={cn(
                  'text-xs mt-1',
                  isDarkMode ? 'text-gray-400' : 'text-gray-600',
                )}>
                  {t('auth.mpSignup.statsSubtext')}
                </p>
              </div>
            </div>

            {/* Title + benefits */}
            <h3 className={cn(
              'text-xl font-black font-neo-display mb-3',
              isDarkMode ? 'text-neo-white' : 'text-gray-900',
            )}>
              {t('auth.mpSignup.title')}
            </h3>

            <div className="flex flex-wrap gap-2 mb-5">
              {[
                { icon: Trophy, key: 'auth.mpSignup.benefitLeaderboard', accent: 'text-neo-yellow' },
                { icon: TrendingUp, key: 'auth.mpSignup.benefitProgress', accent: 'text-neo-cyan' },
              ].map(({ icon: Icon, key, accent }) => (
                <div
                  key={key}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-black shadow-hard-sm',
                    isDarkMode ? 'bg-neo-navy' : 'bg-white',
                  )}
                >
                  <Icon size={15} strokeWidth={2.5} className={accent} />
                  <span className={cn(
                    'text-xs font-bold',
                    isDarkMode ? 'text-neo-white' : 'text-gray-800',
                  )}>
                    {t(key)}
                  </span>
                </div>
              ))}
            </div>

            {/* OAuth buttons */}
            <OAuthButtonGroup onSignIn={signIn} loadingProvider={loadingProvider} analyticsSource="mp_sheet" />

            {error && (
              <p className="text-neo-red text-xs mt-2 text-center">{error}</p>
            )}

            {/* Dismiss */}
            <button
              type="button"
              onClick={(e) => requestDismiss(e.currentTarget)}
              className={cn(
                'w-full mt-3 text-center text-xs py-2',
                isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600',
              )}
            >
              {t('auth.firstWin.maybeLater')}
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
    </>
  );
};

export default MultiplayerSignupSheet;
