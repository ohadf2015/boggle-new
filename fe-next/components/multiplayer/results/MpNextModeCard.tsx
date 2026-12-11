'use client';

import { getModePresentation, type ModeColorFamily } from '@/lib/multiplayer/modePresentation';
import type { GameModeOption } from '@/components/GameModeSelector';
import { FALLBACK_MODE_ICON, MODE_ICONS } from '../round/roundModes';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PressSurface } from '@/components/motion/PressSurface';
import { PopIn } from '@/components/motion/PopIn';
import { cn } from '@/lib/utils';
import { MpSheet } from '../shell/MpSheet';

type TFn = (key: string, params?: Record<string, string | number>) => string;

/** Whole class strings per colour family (Tailwind must see them in source). */
export const MODE_TONE: Record<ModeColorFamily, { card: string; icon: string; text: string }> = {
  lime: { card: 'border-neo-lime', icon: 'bg-neo-lime text-neo-black', text: 'text-neo-lime' },
  pink: { card: 'border-neo-pink', icon: 'bg-neo-pink text-neo-black', text: 'text-neo-pink' },
  cyan: { card: 'border-neo-cyan', icon: 'bg-neo-cyan text-neo-black', text: 'text-neo-cyan' },
  purple: { card: 'border-neo-purple', icon: 'bg-neo-purple text-neo-white', text: 'text-neo-purple' },
  orange: { card: 'border-neo-orange', icon: 'bg-neo-orange text-neo-black', text: 'text-neo-orange' },
};

export interface NextModeOption {
  id: string;
  color: ModeColorFamily;
  icon: string;
  labelKey: string;
}

/** The next-round modes a host can pick from results (a subset of what the server relay accepts). */
export const NEXT_MODES: GameModeOption[] = ['classic', 'word-hunt', 'wheel-rush', 'blast'];

export const BOARD_NEXT_OPTIONS: NextModeOption[] = NEXT_MODES.map((id) => {
  const p = getModePresentation(id);
  return { id, color: p.color, icon: p.icon, labelKey: p.labelKey };
});

export interface MpNextModeChipProps {
  /** The upcoming mode; null for a joiner before the host's pick arrives. */
  mode: string | null;
  options?: NextModeOption[];
  /** Host (or teacher): the chip opens a picker. Without it the viewer just sees the pick. */
  onChange?: (mode: string) => void;
  /** The picker opened / closed (the stage holds the auto-advance while it is open). */
  onOpenChange?: (open: boolean) => void;
  t: TFn;
  className?: string;
}

/**
 * NEXT UP as one small chip beside the CTA. Host: tap it to open the picker
 * (one tap picks and closes). Joiner: the host's pick, popping in each time it
 * changes, or "host is picking" until it lands.
 */
export function MpNextModeChip({ mode, options = BOARD_NEXT_OPTIONS, onChange, onOpenChange, t, className }: MpNextModeChipProps) {
  const [open, setOpen] = useState(false);
  const setPicker = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  const p = mode ? getModePresentation(mode) : null;
  const o = options.find((x) => x.id === mode) ?? (p ? { id: mode as string, color: p.color, icon: p.icon, labelKey: p.labelKey } : null);
  const Icon = o ? MODE_ICONS[o.icon] ?? FALLBACK_MODE_ICON : FALLBACK_MODE_ICON;
  const face = (
    <>
      <span className={cn('shrink-0 grid place-items-center rounded-full border-2 border-neo-black w-[calc(24px*var(--mp-u,1))] h-[calc(24px*var(--mp-u,1))]', o ? MODE_TONE[o.color].icon : 'bg-neo-navy text-neo-white/70')}>
        <Icon aria-hidden="true" className="w-[calc(14px*var(--mp-u,1))] h-[calc(14px*var(--mp-u,1))]" />
      </span>
      <span className="min-w-0 flex flex-col items-start leading-none">
        <span className="text-[calc(9px*var(--mp-u,1))] tracking-widest text-neo-white/60">{t('mpUi.results.nextUp')}</span>
        <span className={cn('max-w-full truncate font-neo-display text-[calc(12px*var(--mp-u,1))]', o ? MODE_TONE[o.color].text : 'text-neo-white/70')}>
          {o ? t(o.labelKey) : t('mpUi.results.hostPicking')}
        </span>
      </span>
    </>
  );
  const chip = cn(
    'inline-flex items-center max-w-full min-w-0 rounded-full border-2 bg-neo-navy-light ps-1 pe-2.5 h-[calc(40px*var(--mp-u,1))] gap-[calc(6px*var(--mp-u,1))] font-bold uppercase',
    o ? MODE_TONE[o.color].card : 'border-neo-cream/40',
  );

  if (!onChange) {
    return (
      <div data-testid="mp-next-mode" data-mode={mode ?? ''} role="status" aria-live="polite" className={cn('min-w-0', className)}>
        <PopIn key={mode ?? 'pending'} className={chip}>{face}</PopIn>
      </div>
    );
  }

  return (
    <div data-testid="mp-next-mode" data-mode={mode ?? ''} className={cn('min-w-0', className)}>
      <PressSurface
        aria-haspopup="dialog"
        aria-label={`${t('mpUi.results.chooseMode')}: ${o ? t(o.labelKey) : ''}`}
        lip={2}
        onClick={() => setPicker(true)}
        className={chip}
      >
        {face}
        <ChevronDown aria-hidden="true" className="shrink-0 w-4 h-4 text-neo-white/70" />
      </PressSurface>
      {open && (
        <MpSheet open onClose={() => setPicker(false)} title={t('mpUi.results.chooseMode')} testId="mp-next-mode-picker">
          <div role="radiogroup" aria-label={t('mpUi.results.chooseMode')} className="grid grid-cols-2 gap-3 pb-2">
            {options.map((opt, i) => {
              const active = opt.id === mode;
              const OptIcon = MODE_ICONS[opt.icon] ?? FALLBACK_MODE_ICON;
              return (
                <PopIn key={opt.id} index={i}>
                  <PressSurface
                    role="radio"
                    aria-checked={active}
                    data-testid={`mp-next-mode-option-${opt.id}`}
                    lip={active ? 4 : 2}
                    onClick={() => {
                      onChange(opt.id);
                      setPicker(false);
                    }}
                    className={cn(
                      'w-full min-h-[72px] flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2',
                      active ? cn(MODE_TONE[opt.color].icon, 'border-neo-black') : cn('bg-neo-navy-light text-neo-white', MODE_TONE[opt.color].card),
                    )}
                  >
                    <OptIcon aria-hidden="true" className="w-6 h-6" />
                    <span className="max-w-full line-clamp-2 break-words text-center font-neo-display text-sm font-bold uppercase leading-tight">{t(opt.labelKey)}</span>
                  </PressSurface>
                </PopIn>
              );
            })}
          </div>
        </MpSheet>
      )}
    </div>
  );
}
