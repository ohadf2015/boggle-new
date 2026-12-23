'use client';

import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { m } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { useShouldReduceMotion } from '@/contexts/AccessibilityContext';
import { cn } from '@/lib/utils';
import { fitLine } from './fitLine';

const SLOT_ATTR = 'data-round-news-slot';

/** `row`: a one-line HUD band above the board. `card`: a side-rail card beside it. */
type SlotShape = 'row' | 'card';

/** Marks reserved space, never over the board, that round news may cover for a moment. The parent must be positioned. */
export function RoundNewsSlot({ shape, className }: { shape: SlotShape; className?: string }) {
  return <div {...{ [SLOT_ATTR]: shape }} className={cn('pointer-events-none absolute inset-0 z-20 flex', shape === 'row' && '[container-type:size]', className)} />;
}

/** Puts its content in the round's visible news slot; with no slot on screen it sits at the very top. */
export function RoundNews({ children }: { children: (shape: SlotShape) => ReactNode }) {
  const [slot, setSlot] = useState<Element | null | undefined>(undefined);
  useLayoutEffect(() => {
    const pick = () => {
      const slots = [...document.querySelectorAll(`[${SLOT_ATTR}]`)];
      setSlot(slots.find((el) => el.getClientRects().length > 0) ?? slots[0] ?? null);
    };
    pick();
    window.addEventListener('resize', pick);
    return () => window.removeEventListener('resize', pick);
  }, []);

  if (slot === undefined) return null;
  if (slot) return createPortal(children(slot.getAttribute(SLOT_ATTR) as SlotShape), slot);
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 mx-auto flex h-14 max-w-xl px-2 pt-[env(safe-area-inset-top)] [container-type:size]">{children('row')}</div>,
    document.body,
  );
}

const TONE = {
  blizzard: 'bg-neo-cyan text-neo-black',
  lightning: 'bg-neo-yellow text-neo-black',
  meteor: 'bg-neo-orange text-neo-black',
  earthquake: 'bg-neo-red text-neo-white',
} as const;

const SWAP = { delay: 1, duration: 0.15 };

interface RoundEventStripProps {
  tone: keyof typeof TONE;
  icon: LucideIcon;
  title: string;
  effect: string;
}

/** The round-event warning: slams into the news slot and leaves every letter playable. */
export function RoundEventStrip({ tone, icon: Icon, title, effect }: RoundEventStripProps) {
  const still = useShouldReduceMotion();
  return (
    <RoundNews>
      {(shape) => (
        <m.div
          role="alert"
          aria-live="assertive"
          data-testid="round-event-strip"
          data-tone={tone}
          initial={still ? false : { scale: 1.25, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 18 }}
          className={cn(
            'flex w-full items-center rounded-neo border-neo-black font-neo-display',
            shape === 'row' ? 'justify-center gap-2 border-2 px-2 shadow-hard-sm' : 'gap-3 border-3 p-3 shadow-hard tv:p-5',
            TONE[tone],
          )}
        >
          <m.span
            aria-hidden
            className="shrink-0"
            initial={false}
            animate={still ? undefined : { rotate: [0, -14, 14, 0], scale: [1, 1.2, 1.2, 1] }}
            transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.3 }}
          >
            <Icon className={shape === 'row' ? 'h-6 w-6' : 'h-9 w-9 tv:h-14 tv:w-14'} strokeWidth={2.75} />
          </m.span>
          {shape === 'row' ? (
            // One line of height: the name lands first, then what it does takes its place.
            <span dir="auto" className="grid h-full min-w-0 flex-1 items-center text-center [container-type:size]">
              <m.span className="whitespace-nowrap font-bold uppercase leading-none [grid-area:1/1]" style={{ fontSize: fitLine(title, '1.125rem') }} initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={SWAP}>
                {title}
              </m.span>
              <m.span className="text-balance font-bold leading-[1.1] [grid-area:1/1]" style={{ fontSize: fitLine(effect, '0.75rem', 2) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={SWAP}>
                {effect}
              </m.span>
            </span>
          ) : (
            <span
              dir="auto"
              className="min-w-0 flex-1 [container-type:inline-size]"
              style={{ '--word-fit': `${(100 / (Math.max(...title.split(' ').map((w) => w.length)) * 0.86)).toFixed(1)}cqw` } as CSSProperties}
            >
              <span className="block text-[length:min(1.125rem,var(--word-fit))] font-bold uppercase leading-none tracking-wide tv:text-[length:min(2.25rem,var(--word-fit))]">{title}</span>
              <span className="mt-1 block break-words text-[length:min(0.875rem,var(--word-fit))] font-bold leading-snug tv:text-[length:min(1.25rem,var(--word-fit))]">{effect}</span>
            </span>
          )}
        </m.div>
      )}
    </RoundNews>
  );
}
