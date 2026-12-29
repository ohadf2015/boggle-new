'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { ChevronRight, MoreHorizontal, Volume2, VolumeX, type LucideIcon } from 'lucide-react';
import { MpSheet } from '@/components/multiplayer/shell/MpSheet';
import { useMasterMute } from '@/hooks/useMasterMute';
import { useRegisterHeaderAudioControl } from '@/contexts/NavigationContext';
import { useSheetSide } from './useSheetSide';
import { cn } from '@/lib/utils';

type T = (path: string, params?: Record<string, string | number>) => string;

const ROW =
  'w-full min-h-14 flex items-center gap-3 rounded-neo border-2 border-neo-cream/40 bg-neo-navy px-3 py-2 text-start transition-transform active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-neo-cyan';

/** One tray row: icon, label, optional detail, and a chevron or a trailing badge. */
export function LobbyMoreRow({
  icon: Icon,
  label,
  detail,
  onSelect,
  trailing,
  testId,
  pressed,
}: {
  icon?: LucideIcon;
  label: string;
  detail?: ReactNode;
  onSelect: () => void;
  trailing?: ReactNode;
  testId?: string;
  /** A toggle row (sound): announced as on/off. */
  pressed?: boolean;
}) {
  return (
    <button type="button" data-testid={testId} onClick={onSelect} aria-pressed={pressed} className={ROW}>
      {Icon && (
        <span className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-neo border-2 border-neo-black bg-neo-navy-light text-neo-white shadow-hard-sm">
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      )}
      <span className="min-w-0 flex-1 flex flex-col">
        <span className="font-neo-display text-sm font-bold uppercase tracking-wide text-neo-white">{label}</span>
        {detail && <span className="text-xs max-[719px]:text-sm font-bold text-neo-white/70">{detail}</span>}
      </span>
      {trailing ?? <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-neo-white/60 rtl:-scale-x-100" />}
    </button>
  );
}

/** Master mute as a tray row (same `lobby-audio-button` contract as the old header icon). */
function SoundRow() {
  const { allMuted, toggle, label, title } = useMasterMute();
  const Icon = allMuted ? VolumeX : Volume2;
  return (
    <button type="button" data-testid="lobby-audio-button" onClick={toggle} aria-pressed={!allMuted} aria-label={label} className={ROW}>
      <span className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-neo border-2 border-neo-black bg-neo-navy-light text-neo-white shadow-hard-sm">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 font-neo-display text-sm font-bold uppercase tracking-wide text-neo-white">{title}</span>
      <span aria-hidden="true" className={cn('h-6 w-11 shrink-0 rounded-full border-2 border-neo-black p-0.5 transition-colors', allMuted ? 'bg-neo-navy-light' : 'bg-neo-lime')}>
        <span className={cn('block h-4 w-4 rounded-full bg-neo-black transition-transform', !allMuted && 'translate-x-5 rtl:-translate-x-5')} />
      </span>
    </button>
  );
}

/**
 * The lobby's ONE "more" control: chat, how to play, settings, sound, bots,
 * the waiting game and friends all live in this tray, so the lobby body is
 * invite · seats · mode · GO. While the lobby is up it also stands the
 * global sound button down (sound lives in here). The unread chat count
 * rides on the trigger so a message is never missed.
 */
export function LobbyMoreMenu({
  t,
  unread,
  children,
  className,
}: {
  t: T;
  unread: number;
  /** Rows; call `close` before opening another sheet or dialog. */
  children: (close: () => void) => ReactNode;
  className?: string;
}) {
  useRegisterHeaderAudioControl();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const side = useSheetSide(open);
  return (
    <>
      <button
        type="button"
        data-testid="lobby-more-button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unread > 0 ? `${t('mpUi.lobby.more')} · ${t('mpUi.lobby.chatUnread', { count: unread })}` : t('mpUi.lobby.more')}
        onClick={() => setOpen(true)}
        className={cn(
          'relative inline-flex items-center justify-center shrink-0 h-10 min-w-10 px-2 tv:h-16 tv:min-w-16 rounded-neo border-2 border-neo-cream/40 bg-neo-navy-light text-neo-white shadow-hard-sm transition-transform active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-neo-cyan',
          className,
        )}
      >
        <MoreHorizontal aria-hidden="true" className="h-6 w-6" />
        {unread > 0 && (
          <span
            key={unread}
            data-testid="lobby-more-unread"
            className="absolute -top-2 -end-2 min-w-5 h-5 px-1 rounded-full border-2 border-neo-black bg-neo-pink text-neo-black text-[11px] font-bold leading-4 text-center animate-mp-bump"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      <MpSheet open={open} onClose={close} title={t('mpUi.lobby.more')} side={side} testId="lobby-more-sheet">
        <div className="flex flex-col gap-2">
          {children(close)}
          <SoundRow />
        </div>
      </MpSheet>
    </>
  );
}
