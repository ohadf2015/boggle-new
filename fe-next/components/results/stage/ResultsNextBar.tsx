'use client';

import { PressSurface } from '@/components/motion/PressSurface';
import type { ReactNode } from 'react';

interface BarAction {
  label: string;
  onClick: () => void;
  testId?: string;
}

interface ResultsNextBarProps {
  primary: BarAction & { icon?: ReactNode };
  /** Small square button beside the primary one; its label is the accessible name. */
  secondary?: BarAction & {
    icon: ReactNode;
    title?: string;
    /** Visible caption under the icon, so the icon-only button reads without a long-press. */
    shortLabel?: string;
    /** Short feedback after the action (e.g. "Copied"); '' keeps the live region mounted but silent. */
    note?: string;
  };
  shine?: boolean;
  /** `fixed` pins to the viewport (pages that scroll the window); `inline` sits as the last flex child. */
  placement?: 'inline' | 'fixed';
  testId?: string;
  barRef?: React.Ref<HTMLDivElement>;
  /** Extra row pinned above the buttons (e.g. a next-mode picker). */
  top?: ReactNode;
  /**
   * Inline placement also clears the native ad banner, which sits directly
   * above the tab bar: with only the tab bar reserved, the banner covered the
   * whole pinned bar on phones.
   */
  clearAdBand?: boolean;
}

/** The one primary "keep playing" action, pinned under the scrolling results. */
export function ResultsNextBar({
  primary,
  secondary,
  shine = false,
  placement = 'inline',
  testId = 'results-next-bar',
  barRef,
  top,
  clearAdBand = false,
}: ResultsNextBarProps) {
  const position =
    placement === 'fixed'
      ? 'fixed inset-x-0 bottom-[var(--cookie-consent-height,0px)] z-50'
      : clearAdBand
        ? 'relative z-20 mb-[calc(var(--bottom-nav-height,0px)+var(--admob-banner-height,0px))] shrink-0'
        : 'relative z-20 mb-[var(--bottom-nav-height,0px)] shrink-0';
  return (
    <div
      ref={barRef}
      className={`${position} bg-neo-navy px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5`}
      data-testid={testId}
      data-results-next-bar
    >
      <span
        aria-hidden="true"
        data-testid="quick-results-cta-fade"
        className="pointer-events-none absolute inset-x-0 bottom-full h-12 bg-linear-to-t from-neo-navy to-transparent"
      />
      {top && <div className="mx-auto mb-2.5 w-full max-w-md">{top}</div>}
      <div className="relative mx-auto flex w-full max-w-md items-stretch gap-2.5">
        {secondary?.note !== undefined && (
          <span
            role="status"
            aria-live="polite"
            data-testid={secondary.testId ? `${secondary.testId}-note` : undefined}
            className={
              secondary.note
                ? 'pointer-events-none absolute bottom-full start-0 mb-2 whitespace-nowrap rounded-neo border-2 border-black bg-neo-cream px-3 py-1.5 font-neo-display text-sm font-bold text-neo-black shadow-hard'
                : 'sr-only'
            }
          >
            {secondary.note}
          </span>
        )}
        {secondary && (
          <PressSurface
            lip={2}
            data-testid={secondary.testId}
            onClick={secondary.onClick}
            aria-label={secondary.label}
            title={secondary.title ?? secondary.label}
            className={`flex h-[56px] min-h-[44px] shrink-0 items-center justify-center rounded-2xl border-[3px] border-neo-white/25 text-neo-cream shadow-neo-cream/30 ${secondary.shortLabel ? 'min-w-[64px] flex-col gap-0.5 px-2' : 'w-[56px]'}`}
          >
            {secondary.icon}
            {secondary.shortLabel && (
              <span className="max-w-[72px] truncate font-neo-display text-[10px] font-bold uppercase leading-none tracking-wide">
                {secondary.shortLabel}
              </span>
            )}
          </PressSurface>
        )}
        <PressSurface
          lip={4}
          data-testid={primary.testId}
          onClick={primary.onClick}
          className="relative flex h-[56px] flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl border-[3px] border-black bg-neo-lime px-3 font-neo-display text-lg font-bold uppercase tracking-[0.12em] text-black"
        >
          {shine && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/45 animate-[qp-shine_4s_ease-in-out_2.3s_infinite_both]"
            />
          )}
          {primary.icon && <span className="relative" aria-hidden="true">{primary.icon}</span>}
          <span className="relative truncate">{primary.label}</span>
        </PressSurface>
      </div>
    </div>
  );
}
