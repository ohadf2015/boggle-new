'use client';

import React, { useCallback, useEffect, useId, useState } from 'react';
import { m } from 'framer-motion';
import { cn } from '../../../lib/utils';
import { getModeDescription, type GameModeOption } from '@/components/GameModeSelector';
import { ModeArt } from '@/components/multiplayer/lobby/ModeArt';
import { type ModeColorFamily } from '@/lib/multiplayer/modePresentation';
import { MP_MODES, MP_IN_WORK_MODES, DEFAULT_MP_MODE, mpLobbyMode, mpModeColor, mpModeNameKey } from '@/lib/multiplayer/mpModes';
import { MOTION } from '@/components/motion/tokens';
import styles from '@/components/multiplayer/lobby/lobby.module.css';
import { getGameModeRules } from '@/backend/modes/rules';
import type { GameMode, Language } from '@/shared/types';

interface BattleModeCardProps {
  selectedGameMode: GameModeOption;
  setSelectedGameMode?: (mode: GameModeOption) => void;
  t: (path: string, params?: Record<string, string | number>) => string;
  /** Legacy host flag — gates nothing; in-work modes follow `showInWorkModes`. */
  isAdmin?: boolean;
  /** Admin or beta tester: also offer the in-work modes (the server enforces the same gate). */
  showInWorkModes?: boolean;
  /** Board language — gates beta modes with curated content (crossword: en/he). */
  language?: string | null;
  /** @deprecated Blast is offered to all players now. */
  hasBlastAccess?: boolean;
  /** @deprecated How to play lives in the lobby's "more" tray now. */
  onHowToPlay?: () => void;
  /** Joiner: the tiles mirror the host's pick and cannot be changed. */
  readOnly?: boolean;
  /** Stretch the tile grid to the space the parent gives it (lobby body). */
  fill?: boolean;
  className?: string;
}

/**
 * Full class literals per colour family (Tailwind keeps only literal strings).
 * The family comes from `getModePresentation` (via mpModes), the palette the
 * countdown and results use, so a mode wears one colour through the match.
 */
const FAMILY: Record<ModeColorFamily, { ring: string; tint: string; rest: string; icon: string }> = {
  lime: { ring: 'border-neo-lime', tint: 'bg-neo-lime/20', rest: 'border-neo-lime/50 hover:border-neo-lime', icon: 'text-neo-lime' },
  pink: { ring: 'border-neo-pink', tint: 'bg-neo-pink/20', rest: 'border-neo-pink/50 hover:border-neo-pink', icon: 'text-neo-pink' },
  cyan: { ring: 'border-neo-cyan', tint: 'bg-neo-cyan/20', rest: 'border-neo-cyan/50 hover:border-neo-cyan', icon: 'text-neo-cyan' },
  purple: { ring: 'border-neo-purple', tint: 'bg-neo-purple/20', rest: 'border-neo-purple/50 hover:border-neo-purple', icon: 'text-neo-purple' },
  orange: { ring: 'border-neo-orange', tint: 'bg-neo-orange/20', rest: 'border-neo-orange/50 hover:border-neo-orange', icon: 'text-neo-orange' },
};

/**
 * The lobby mode picker: four big illustrated tiles, two by two (the MP list
 * from `mpModes`). The pick is marked by ONE tint that springs from tile to
 * tile (shared layoutId), so when the host changes mode every phone sees it
 * move. A tint, not a solid flood — START/READY stays the lobby's one solid
 * CTA. One line under the grid gives the picked mode's rule. `readOnly` is the
 * joiner's live mirror of the host's pick.
 */
export function BattleModeCard({
  selectedGameMode,
  setSelectedGameMode,
  t,
  showInWorkModes = false,
  language,
  readOnly = false,
  fill = false,
  className,
}: BattleModeCardProps): React.ReactElement {
  const highlightId = useId();
  const shown = mpLobbyMode(selectedGameMode);
  // Re-tapping the already-selected tile used to be a silent no-op (GR #11743).
  // Every tap bumps `ack` so the tile and the status line mutate in the same turn.
  const [ack, setAck] = useState<{ n: number; mode: GameModeOption } | null>(null);
  const handleSelect = useCallback((mode: GameModeOption) => {
    if (readOnly) return;
    setSelectedGameMode?.(mode);
    setAck((prev) => ({ n: (prev?.n ?? 0) + 1, mode }));
  }, [readOnly, setSelectedGameMode]);

  const inWork: GameMode[] = showInWorkModes
    ? MP_IN_WORK_MODES.filter((mode) => getGameModeRules(mode).languages?.includes((language || 'en') as Language) ?? true)
    : [];
  const modes: GameMode[] = [...MP_MODES, ...inWork];
  const selectionHidden = (MP_IN_WORK_MODES as readonly string[]).includes(selectedGameMode) && !inWork.includes(selectedGameMode as GameMode);

  useEffect(() => {
    if (selectionHidden && !readOnly) setSelectedGameMode?.(DEFAULT_MP_MODE);
  }, [selectionHidden, readOnly, setSelectedGameMode]);

  return (
    <section data-testid="battle-mode-card" className={cn('flex flex-col gap-2 min-w-0', fill && 'flex-1', className)}>
      <h3 className="font-neo-display text-[length:calc(14px*var(--mp-u,1))] font-bold uppercase tracking-wider text-neo-white/80">
        {t(readOnly ? 'mpUi.lobby.hostPicked' : 'hostView.battleMode')}
      </h3>
      {/*
       * Rows keep their automatic (content) minimum: fr rows inside a
       * definite-height grid let tiles compress into each other on short
       * phones. fill only stretches the grid into FREE height.
       */}
      <div className={cn('grid grid-cols-2 gap-2 desktop-tall:gap-[calc(10px*var(--mp-u,1))]', fill && 'flex-1 content-center')}>
        {modes.map((mode) => {
          const isActive = shown === mode;
          const family = FAMILY[mpModeColor(mode)];
          return (
            <button
              key={mode}
              type="button"
              onClick={() => handleSelect(mode)}
              disabled={readOnly}
              data-testid={`game-mode-${mode}`}
              data-ack={ack?.mode === mode ? ack.n : undefined}
              aria-pressed={isActive}
              className={cn(
                styles.modeTile,
                'relative isolate group flex items-center gap-2 min-w-0 min-h-[64px] tall:min-h-[72px] [@media(max-height:700px)]:min-h-[54px] max-h-[calc(150px*var(--mp-u,1))] px-2.5 py-2 rounded-neo border-2 bg-neo-navy-light text-neo-white text-start',
                'min-[720px]:flex-col min-[720px]:justify-center min-[720px]:text-center',
                'transition-[transform,border-color,box-shadow] duration-150 disabled:cursor-default',
                !readOnly && 'active:translate-y-0.5 active:shadow-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-white focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy',
                isActive ? cn(family.ring, 'border-[3px] shadow-hard', styles.chipPunch) : cn('shadow-hard-sm', family.rest),
              )}
            >
              {isActive && (
                <m.span
                  layoutId={`mode-pick-${highlightId}`}
                  data-testid="mode-tile-highlight"
                  aria-hidden="true"
                  transition={MOTION.settle}
                  className={cn('absolute inset-0 -z-10 rounded-[inherit]', family.tint)}
                />
              )}
              <ModeArt
                key={ack?.mode === mode ? `on-${ack.n}` : mode}
                mode={mode}
                className={cn(
                  styles.modeArt,
                  'block shrink-0 w-[clamp(40px,24%,72px)] min-[720px]:w-full min-[720px]:flex-1 min-h-0 max-h-[calc(72px*var(--mp-u,1))] max-[719px]:max-h-[48px] [@media(max-height:700px)]:max-h-[36px] desktop-medium-short:max-h-[calc(52px*var(--mp-u,1))]',
                  family.icon,
                  isActive && styles.modeArtOn,
                )}
              />
              <span className="min-w-0 flex-1 min-[720px]:flex-none max-w-full font-neo-display text-sm desktop-tall:text-[length:calc(15px*var(--mp-u,1))] font-bold uppercase leading-[1.1] line-clamp-2 break-words">
                {t(mpModeNameKey(mode))}
              </span>
            </button>
          );
        })}
      </div>
      {ack && (
        <p
          key={ack.n}
          data-testid="mode-select-ack"
          data-ack={ack.n}
          role="status"
          aria-live="polite"
          className={cn(styles.modeAck, 'min-h-5 text-xs max-[719px]:text-base desktop-tall:text-[length:calc(14px*var(--mp-u,1))] leading-snug font-bold text-neo-lime')}
        >
          {t('mpUi.lobby.modeOn', { mode: t(mpModeNameKey(ack.mode)) })}
        </p>
      )}
      {/* A joiner hears the host's switch: the rule line re-mounts and hops in. */}
      <p
        key={readOnly ? shown : 'rule'}
        aria-live={readOnly ? 'polite' : undefined}
        className={cn('min-h-5 text-xs max-[719px]:text-base desktop-tall:text-[length:calc(14px*var(--mp-u,1))] leading-snug font-bold text-neo-white/80 line-clamp-2', readOnly && styles.modeAck)}
      >
        {getModeDescription(shown, t)}
      </p>
    </section>
  );
}
