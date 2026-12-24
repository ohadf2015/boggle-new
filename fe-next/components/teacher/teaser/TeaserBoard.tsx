'use client';

import { useRef, type PointerEvent } from 'react';
import { m } from 'framer-motion';
import { EDU_MOTION } from '@/components/education/motion';
import { isAdjacent } from '@/lib/education/eslCefrDemo';
import { cn } from '@/lib/utils';

/** The letter board: drag across letters or tap them one by one, with a line that follows the word. */
export function TeaserBoard({
  letters,
  path,
  hintTile,
  live,
  rtl,
  still,
  label,
  onTouch,
  onLift,
}: {
  letters: readonly string[];
  path: readonly number[];
  /** First letter of a word nobody found yet; it nudges a teacher who has not started. */
  hintTile: number | null;
  live: boolean;
  rtl: boolean;
  still: boolean;
  label: string;
  onTouch: (tile: number, dragging: boolean) => void;
  onLift: () => void;
}) {
  const cols = Math.round(Math.sqrt(letters.length));
  const drag = useRef<{ from: number; last: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const tileUnder = (e: PointerEvent): number | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-tile]');
    if (!el) return null;
    // Only the middle of a tile counts, so a diagonal drag does not clip the corners it passes.
    const box = el.getBoundingClientRect();
    const off = Math.hypot(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2));
    return off <= box.width * 0.42 || !drag.current ? Number(el.getAttribute('data-tile')) : null;
  };

  const down = (e: PointerEvent) => {
    suppressClick.current = false;
    const tile = tileUnder(e);
    if (live && tile !== null) drag.current = { from: tile, last: tile, moved: false };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const tile = tileUnder(e);
    if (tile === null || tile === d.last || !isAdjacent(d.last, tile)) return;
    if (!d.moved) {
      d.moved = true;
      onLift();
      onTouch(d.from, true);
    }
    d.last = tile;
    onTouch(tile, true);
  };
  const up = () => {
    if (drag.current?.moved) {
      suppressClick.current = true;
      onLift();
    }
    drag.current = null;
  };

  const point = (i: number) => {
    const c = i % cols;
    const x = ((rtl ? cols - 1 - c : c) + 0.5) * 100;
    return `${x},${(Math.floor(i / cols) + 0.5) * 100}`;
  };

  return (
    <div
      data-testid="teaser-board"
      role="group"
      aria-label={label}
      dir={rtl ? 'rtl' : 'ltr'}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      className="relative mx-auto grid w-full max-w-[20rem] touch-none select-none gap-2 sm:gap-2.5"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {letters.map((letter, i) => {
        const step = path.indexOf(i);
        const active = step >= 0;
        return (
          <m.button
            key={i}
            type="button"
            data-tile={i}
            aria-label={letter}
            aria-pressed={active}
            disabled={!live}
            onClick={() => {
              if (suppressClick.current) { suppressClick.current = false; return; }
              onTouch(i, false);
            }}
            initial={still ? false : { y: -26, rotate: i % 2 ? 7 : -7, scale: 0.7 }}
            animate={still
              ? { y: 0, rotate: 0, scale: 1 }
              : { y: active ? -4 : 0, rotate: 0, scale: active ? 1.06 : hintTile === i ? [1, 1.09, 1] : 1 }}
            transition={still
              ? { duration: 0 }
              : hintTile === i && !active
                ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                : { ...EDU_MOTION.spring.pop, delay: live ? 0 : (i % cols) * 0.05 + Math.floor(i / cols) * 0.07 }}
            className={cn(
              'relative aspect-square rounded-neo border-[3px] border-neo-black font-neo-display text-2xl font-black text-neo-black shadow-hard sm:text-3xl',
              'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan disabled:cursor-default',
              active ? 'bg-neo-lime' : 'bg-neo-cream',
            )}
          >
            {letter}
          </m.button>
        );
      })}
      {path.length > 1 ? (
        <svg aria-hidden="true" viewBox={`0 0 ${cols * 100} ${cols * 100}`} className="pointer-events-none absolute inset-0 size-full">
          <polyline points={path.map(point).join(' ')} fill="none" stroke="var(--neo-pink)" strokeOpacity={0.75} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
}
