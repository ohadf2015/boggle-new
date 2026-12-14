'use client';

import { AdaptiveMotion, AdaptiveAnimatePresence } from '@/components/motion/AdaptiveMotion';

interface BlastRoundOverBannerProps {
  active: boolean;
  t: (key: string, fallback?: string) => string | undefined;
}

/** Little coloured squares that hop out of the banner as it lands. */
const CONFETTI = [
  { cls: 'bg-neo-pink', x: -112, y: -40, r: -24 },
  { cls: 'bg-neo-cyan', x: -84, y: 34, r: 18 },
  { cls: 'bg-neo-yellow', x: -30, y: -52, r: 40 },
  { cls: 'bg-neo-lime', x: 36, y: 46, r: -32 },
  { cls: 'bg-neo-purple', x: 92, y: -38, r: 22 },
  { cls: 'bg-neo-orange', x: 118, y: 28, r: -16 },
] as const;

/**
 * "That's the board!" — a light, friendly stamp that rides along with the
 * board send-off when no words are left (solo). Replaces the old Sugar Crush
 * mascot overlay. Stateless: the parent owns `active`.
 */
export function BlastRoundOverBanner({ active, t }: BlastRoundOverBannerProps) {
  const title = t('blast.finale.title', '') ?? '';
  const subtitle = t('blast.finale.subtitle', '') ?? '';

  return (
    <AdaptiveAnimatePresence>
      {active && (
        <div
          className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center"
          role="status"
          aria-live="polite"
          data-testid="blast-round-over-banner"
        >
          <AdaptiveMotion.div
            initial={{ y: 40, scale: 0.6, rotate: -8, opacity: 0 }}
            animate={{ y: 0, scale: 1, rotate: -3, opacity: 1 }}
            exit={{ y: -24, scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 18 }}
            className="relative flex flex-col items-center"
          >
            {CONFETTI.map((c, i) => (
              <AdaptiveMotion.span
                key={c.cls}
                aria-hidden="true"
                className={`absolute left-1/2 top-1/2 h-3 w-3 rounded-[3px] border-2 border-neo-black ${c.cls}`}
                initial={{ x: 0, y: 0, scale: 0, rotate: 0 }}
                animate={{ x: c.x, y: c.y, scale: 1, rotate: c.r }}
                transition={{ delay: 0.08 + i * 0.03, type: 'spring', stiffness: 380, damping: 14 }}
              />
            ))}
            <span className="relative rounded-neo border-3 border-neo-black bg-neo-lime px-5 py-2 font-neo-display text-2xl font-black uppercase tracking-wide text-neo-navy shadow-hard-lg sm:text-3xl">
              {title}
            </span>
            {subtitle && (
              <span className="relative -mt-1 rounded-neo border-2 border-neo-black bg-neo-navy px-3 py-1 text-sm font-bold text-neo-white shadow-hard-sm rotate-2">
                {subtitle}
              </span>
            )}
          </AdaptiveMotion.div>
        </div>
      )}
    </AdaptiveAnimatePresence>
  );
}

export default BlastRoundOverBanner;
