'use client';

import React, { memo, useCallback, useEffect, useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { MascotCelebrationVideo, type MascotCelebrationKind } from '@/components/mascot/MascotCelebrationVideo';
import { celebrationTitleFor } from '@/components/mascot/celebrationKind';
import { prefersStaticFullscreenOverlay } from '@/lib/native/webViewLayerFlash';
import { importOptional } from '@/lib/deploy/optionalImport';

/**
 * Confetti palettes per kind — brand colours only. Pure white (#FFFFFF) was
 * removed: on the dark results page a burst of white particles read as the page
 * "flashing white". The vivid lime/pink/cyan/gold/purple pop plenty on navy.
 */
const CONFETTI_COLORS: Record<MascotCelebrationKind, string[]> = {
  champion: ['#FFCB3D', '#FF6B35'],
  'runner-up': ['#00FFFF', '#FF1493'],
  defeat: ['#8B5CF6', '#FF1493'],
  bingo: ['#FF1493', '#00FFFF', '#FFCB3D'],
  knight: ['#FF1493', '#00FFFF'],
  streak: ['#BFFF00', '#00FFFF', '#FFCB3D'],
  explorer: ['#00FFFF', '#FF1493', '#BFFF00'],
  'mission-complete': ['#FFCB3D', '#FF6B35', '#BFFF00'],
};

export interface PreResultFanfareProps {
  kind: MascotCelebrationKind;
  onComplete: () => void;
  /** Translation function from the result page (for the big title + skip label) */
  t: (key: string, fallback?: string) => string;
  /** Optional: show a subtle "pre-result moment" label */
  showPreLabel?: boolean;
  /** Size of the video (defaults to large for pre-result impact) */
  size?: string;
  className?: string;
}

/**
 * PreResultFanfare
 *
 * Plays a cool/witty mascot celebration video as the "pre-result" cinematic moment
 * (full attention on the character + moment), then signals completion so the parent
 * can transition to the full result page (hero, podium, stats, etc.).
 *
 * - Uses the real MascotCelebrationVideo (with halo, sparkles, title, neo-brutalist frame).
 * - Nice exit animation before handing off to results.
 * - Skip button for players who want to jump straight to the numbers.
 * - Respects reduced-motion (skips straight to results).
 *
 * Parent usage example:
 *   const [showFanfare, setShowFanfare] = useState(!!kind);
 *   if (showFanfare) {
 *     return <PreResultFanfare kind={kind} t={t} onComplete={() => setShowFanfare(false)} />;
 *   }
 *   return <Results ... />;
 */
export const PreResultFanfare = memo(function PreResultFanfare({
  kind,
  onComplete,
  t,
  showPreLabel = true,
  size = 'clamp(260px, 72vmin, 560px)',
  className,
}: PreResultFanfareProps) {
  const [isExiting, setIsExiting] = useState(false);

  const handleComplete = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);

    // Give the exit animation a moment, then hand off to the result page
    window.setTimeout(() => {
      onComplete();
    }, 420);
  }, [onComplete, isExiting]);

  const handleSkip = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  // Celebratory confetti burst on mount — two bottom-corner cannons + a centre
  // pop, colour-matched to the kind. Skipped entirely for reduced motion.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let burstTimer = 0;
    const colors = CONFETTI_COLORS[kind];
    void importOptional(() => import('canvas-confetti')).then(({ default: confetti }) => {
      if (cancelled) return;
      // Lighter bursts + shorter ticks: the old 200-particle volley lingered and
      // janked the entrance on phones. Two corner cannons + one small centre pop.
      confetti({ particleCount: 48, spread: 70, startVelocity: 52, angle: 60, origin: { x: 0.12, y: 1 }, colors, ticks: 160, zIndex: 60 });
      confetti({ particleCount: 48, spread: 70, startVelocity: 52, angle: 120, origin: { x: 0.88, y: 1 }, colors, ticks: 160, zIndex: 60 });
      burstTimer = window.setTimeout(() => {
        if (!cancelled) confetti({ particleCount: 36, spread: 100, startVelocity: 34, origin: { x: 0.5, y: 0.42 }, colors, scalar: 1.05, ticks: 150, zIndex: 60 });
      }, 240);
    });
    return () => {
      cancelled = true;
      if (burstTimer) window.clearTimeout(burstTimer);
    };
  }, [kind]);

  const translatedTitle = celebrationTitleFor(kind, t);

  // If user prefers reduced motion we go straight to results (no video)
  const prefersReduced = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hand off from an effect, not from the render body: onComplete() advances the
  // parent's flow state, and calling it while rendering is a setState-during-render
  // of another component.
  useEffect(() => {
    if (prefersReduced) onComplete();
  }, [prefersReduced, onComplete]);

  if (prefersReduced) {
    return null;
  }

  // On the native Android System WebView (and mobile-web Chromium/WebKit, same
  // renderer quirk) a full-area element that animates its opacity FROM 0 promotes
  // a fresh GPU compositor layer whose uninitialised backing paints one white
  // frame before content composites — the "white flash after the first game".
  // Dropping `will-change` is not enough (see commit e46807d5b): the entrance
  // tween itself must not run. So on native/mobile the entrance opacity tweens
  // (edge-glow keyframe + video-wrapper fade-in) are rendered statically — the
  // glow paints at its settled opacity in the normal document layer, over the
  // opaque navy root, and never promotes. Desktop keeps the animated juice.
  const staticOverlay = prefersStaticFullscreenOverlay();

  return (
    <div
      className={cn(
        'relative flex min-h-[70dvh] w-full flex-col items-center justify-center overflow-hidden',
        'bg-[#0A1828] text-white', // match the game dark navy
        className,
      )}
      data-testid="pre-result-fanfare"
      data-kind={kind}
      data-static-overlay={staticOverlay ? 'true' : 'false'}
    >
      {/* Screen-edge electric glow vignette — same effect as the fanfare demo.
          Radial gradient is transparent through the centre and only paints the
          brand pink/cyan past ~78% radius, so it hugs the screen sides. Flashes
          in on mount, then settles into a gentle infinite pulse for the duration
          of the moment. Opacity-only animation = GPU-cheap, no layout cost. */}
      <div
        data-testid="pre-result-edge-glow"
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 z-[1]',
          // Animate the opacity-0 → 1 entrance pulse ONLY off the static path.
          // On native/mobile that opacity-from-0 tween is the white-flash trigger.
          !staticOverlay && 'animate-[preFanfareEdgeGlow_2600ms_ease-in-out_infinite]',
        )}
        style={{
          background:
            'radial-gradient(circle at center, transparent 50%, rgba(191,255,0,0.0) 60%, rgba(255,20,147,0.18) 78%, rgba(0,255,255,0.32) 100%)',
          // Static path: paint at the keyframe's settled (100%) opacity from the
          // first frame — visible, but never tweened from 0, so no layer promotion.
          ...(staticOverlay ? { opacity: 0.85 } : {}),
        }}
      />
      <style>{`
        @keyframes preFanfareEdgeGlow {
          0%   { opacity: 0; }
          14%  { opacity: 1; }
          55%  { opacity: 0.55; }
          100% { opacity: 0.85; }
        }
      `}</style>

      {/* Subtle pre-result context label (top) */}
      {showPreLabel && (
        <div className="mb-4 text-[10px] font-bold uppercase tracking-[3px] text-white/50">
          {t('results.preFanfare', 'moment before the results')}
        </div>
      )}

      {/* The actual cool video — centered and prominent (the star of the "pre" experience) */}
      <AnimatePresence>
        {!isExiting && (
          <m.div
            // Opacity-only: the inner MascotCelebrationVideo already plays its own
            // `lcMcvVideoIn` scale/translate pop. Stacking a second scale+y here
            // double-transformed the same node = the jumpy "stutter" on entrance.
            // Native/mobile: mount at the final opacity (`initial={false}`) so there
            // is no opacity-0 → 1 entrance tween to promote a white-backed layer.
            // Exit still fades (runs ~4s later, long after content has painted).
            initial={staticOverlay ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="relative"
          >
            <MascotCelebrationVideo
              kind={kind}
              size={size}
              overlay={false}
              // The clip LOOPs, so onEnded never fires — without an auto-dismiss
              // the only exit was the skip button and a distracted player got
              // stranded here. Arm the video's own (ref-safe) timer so it hands
              // off to the results page on its own after ~one clip. Skip button
              // stays for players who want to jump ahead.
              autoDismissMs={4000}
              onDone={handleComplete}
              title={translatedTitle}
            />
          </m.div>
        )}
      </AnimatePresence>

      {/* Skip control — always available, becomes more prominent if user waits */}
      <button
        type="button"
        onClick={handleSkip}
        className="mt-8 rounded-2xl border-2 border-white/30 bg-white/5 px-5 py-2 text-sm font-bold uppercase tracking-wider text-white/80 backdrop-blur transition hover:border-white/60 hover:bg-white/10 hover:text-white active:scale-[0.985]"
        data-testid="pre-result-skip"
      >
        {t('results.skipToResults', 'Skip to results')}
      </button>

      <p className="mt-3 max-w-[28ch] text-center text-[10px] text-white/40">
        {t('results.fanfareHint', 'The mascot has something to say first…')}
      </p>
    </div>
  );
});

PreResultFanfare.displayName = 'PreResultFanfare';
