'use client';

import { Check, LogOut, X } from 'lucide-react';
import { MpPrimaryCta } from '../shell/MpPrimaryCta';
import { DirectionalIcon } from '@/components/ui/DirectionalIcon';
import { cn } from '@/lib/utils';
import fx from './mpResults.module.css';

type TFn = (key: string, params?: Record<string, string | number>) => string;

type AutoState = { active: boolean; secondsLeft: number; total: number; cancel: () => void; labelKey?: string };

/** Ready joiner: a calm status bar (never a disabled primary) naming the host's pick once it arrives. */
function MpWaitingHostChip({ next, t }: { next?: string; t: TFn }) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="mp-waiting-host"
      className="flex-1 min-w-0 flex items-center gap-3 rounded-2xl border-2 border-neo-cream/20 bg-neo-navy-light px-3 py-2.5"
    >
      <Check aria-hidden="true" className={cn('shrink-0 w-8 h-8 rounded-full bg-neo-lime text-neo-black border-2 border-neo-black p-1', fx.stamp)} />
      <span className="min-w-0 flex flex-col">
        <span className="font-neo-display font-bold uppercase leading-tight text-lg tv:text-3xl text-neo-cyan">{t('mpUi.results.youreReady')}</span>
        <span key={next ?? ''} className={cn('text-sm font-neo-body font-bold leading-tight text-neo-white/70 truncate', next && fx.chipPop)}>
          {next ? t('mpUi.results.waitingNext', { mode: next }) : t('mpUi.results.waitingHost')}
        </span>
      </span>
    </div>
  );
}

interface CountdownCtaProps {
  label: string;
  /** Shown under the label when no countdown runs (e.g. "2/4 ready"). */
  sublabel?: string;
  onPress: () => void;
  disabled?: boolean;
  auto: AutoState | null;
  t: TFn;
}

/**
 * The one primary action, carrying the auto-advance countdown itself: the
 * sublabel counts down, a bar drains across the button (one step per second,
 * transform only), and a small stop control sits on its end edge as a sibling
 * button, so stopping can never press the CTA.
 */
export function MpCountdownCta({ label, sublabel, onPress, disabled = false, auto, t }: CountdownCtaProps) {
  const counting = !!auto?.active && !disabled;
  const labelKey = auto?.labelKey ?? 'mpUi.results.autoIn';
  const left = auto?.secondsLeft ?? 0;
  const urgent = counting && left <= 3;
  return (
    <div className="relative flex-1 min-w-0">
      <MpPrimaryCta
        tone="lime"
        label={label}
        sublabel={counting ? t(labelKey, { seconds: left }) : sublabel}
        onPress={onPress}
        disabled={disabled}
        className={cn('w-full overflow-hidden', counting && 'pe-[calc(56px*var(--mp-u,1))]')}
      />
      {counting && auto && (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[3px] bottom-[5px] h-[5px] overflow-hidden rounded-full bg-neo-black/15">
            <span
              data-testid="mp-cta-countdown-bar"
              className={cn('block h-full w-full origin-left rtl:origin-right', fx.ctaDrain, urgent ? 'bg-neo-pink' : 'bg-neo-black/55')}
              style={{ transform: `scaleX(${left / auto.total})` }}
            />
          </span>
          <button
            type="button"
            onClick={auto.cancel}
            data-testid="mp-auto-ring"
            aria-label={`${t(labelKey, { seconds: left })} — ${t('mpUi.results.cancelAuto')}`}
            className="absolute top-1/2 -translate-y-1/2 end-[calc(8px*var(--mp-u,1))] grid place-items-center rounded-full border-2 border-neo-black bg-neo-navy text-neo-white w-[calc(44px*var(--mp-u,1))] h-[calc(44px*var(--mp-u,1))]"
          >
            <span key={left} aria-hidden="true" className={cn('font-neo-display font-bold tabular-nums text-[calc(16px*var(--mp-u,1))] leading-none', urgent && 'text-neo-pink', fx.tick)}>
              {left}
            </span>
            <X aria-hidden="true" className="absolute -top-1 -end-1 w-4 h-4 rounded-full border border-neo-black bg-neo-cream text-neo-black p-px" />
          </button>
        </>
      )}
    </div>
  );
}

export interface MpIntermissionFooterProps {
  isHost: boolean;
  isClassroom: boolean;
  isReady: boolean;
  ready: number;
  total: number;
  auto: AutoState | null;
  /** Someone in the room is mid-ad: START holds so the watcher isn't torn out. */
  adHold?: boolean;
  onStart: () => void;
  onReady: () => void;
  /** A classroom student's view of the game the teacher switched the room to; a ready joiner's view of the host's pick. */
  nextModeLabel?: string;
  t: TFn;
}

/** Between rounds: START NEXT (host) | I'M IN (joiner), the countdown riding on it. */
export function MpIntermissionFooter({ isHost, isClassroom, isReady, ready, total, auto, adHold = false, onStart, onReady, nextModeLabel, t }: MpIntermissionFooterProps) {
  const status = total > 0 ? t('mpUi.results.readyCount', { ready, total }) : undefined;
  if (isClassroom && !isHost) {
    return (
      <p role="status" data-testid="mp-teacher-paced" className="px-4 py-3 text-center font-neo-display font-bold text-neo-white/90">
        {nextModeLabel && (
          <span className={cn('mb-1 inline-block rounded-full border-2 border-neo-black bg-neo-cyan px-3 py-0.5 text-sm uppercase tracking-wide text-neo-black shadow-hard-sm', fx.stamp)}>
            {t('eduStudent.results.nextUp', { mode: nextModeLabel })}
          </span>
        )}
        <span className="block">{t('mpUi.results.teacherPaced')}</span>
      </p>
    );
  }
  return (
    <div className="flex items-center gap-[calc(10px*var(--mp-u,1))]">
      {isHost ? (
        <MpCountdownCta label={t('mpUi.results.startNext')} sublabel={adHold ? t('hostView.adWatchHold') : status} onPress={onStart} disabled={adHold} auto={auto} t={t} />
      ) : isReady ? (
        <MpWaitingHostChip next={nextModeLabel} t={t} />
      ) : (
        <MpCountdownCta label={t('mpUi.results.ready')} sublabel={status} onPress={onReady} auto={auto} t={t} />
      )}
    </div>
  );
}

export interface MpFinalFooterProps {
  isHost: boolean;
  isReady: boolean;
  onRematch: () => void;
  onLeave: () => void;
  /** Exit label key; a classroom host's exit goes back to class (the footer's one extra). Arcade rooms leave from the header; share lives in DETAILS. */
  leaveKey?: string;
  /** exp-mp-auto-continue-v1: the series final counts down to a new series. */
  auto?: AutoState | null;
  t: TFn;
}

/** Final results: [REMATCH] (the countdown riding on it), plus a classroom host's way back to class. */
export function MpFinalFooter({ isHost, isReady, onRematch, onLeave, leaveKey = 'mpUi.results.leave', auto = null, t }: MpFinalFooterProps) {
  return (
    <div className="flex items-center gap-[calc(10px*var(--mp-u,1))]">
      {!isHost && isReady ? (
        <MpWaitingHostChip t={t} />
      ) : (
        <MpCountdownCta label={t('mpUi.results.rematch')} sublabel={isHost ? t('mpUi.results.newSeries') : undefined} onPress={onRematch} auto={auto} t={t} />
      )}
      {leaveKey !== 'mpUi.results.leave' && (
        <button
          type="button"
          data-testid="mp-results-leave"
          onClick={onLeave}
          className="shrink-0 inline-flex flex-col items-center justify-center gap-0.5 rounded-neo border-[3px] border-neo-cream/40 bg-neo-navy-light text-neo-white shadow-hard-sm font-bold uppercase h-[calc(64px*var(--mp-u,1))] px-3 text-[calc(10px*var(--mp-u,1))] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
        >
          <DirectionalIcon icon={LogOut} mirror className="w-5 h-5" />
          {t(leaveKey)}
        </button>
      )}
    </div>
  );
}
