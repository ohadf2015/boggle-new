'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import posthog from '@/lib/analytics/lazyPosthog';
import { pingErrorKey, reportRival, sendRivalPing, type ReportWhat } from '@/lib/rivals/pingClient';
import { pingsFor, type PingSituation, type RivalPingErrorCode, type RivalPingId } from '@/lib/rivals/pings';
import { blockUser } from '@/utils/friends';
import { RivalPingPicker } from './RivalPingPicker';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

export interface RivalPingButtonProps {
  targetUserId: string;
  targetName: string;
  context: PingSituation;
  /** Friend rows: no ... menu, and a refusal is shown by the parent instead of under the button. */
  compact?: boolean;
  onRefused?: (code: RivalPingErrorCode) => void;
  /**
   * League rival rows: one small round lightning icon instead of the pink Ping chip and the ... menu.
   * The icon opens the ping choices, and Block and Report sit at the bottom of that same sheet.
   */
  iconOnly?: boolean;
}

type Status = { kind: 'idle' } | { kind: 'sent' } | { kind: 'refused'; code: RivalPingErrorCode };

const chip =
  'inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg border-2 border-neo-black px-3 font-black shadow-hard-sm transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-60 disabled:active:translate-x-0 disabled:active:translate-y-0';

export function RivalPingButton({ targetUserId, targetName, context, compact = false, onRefused, iconOnly = false }: RivalPingButtonProps) {
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const isGuest = !isAuthenticated || !user || user.is_anonymous === true;

  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const closeSheets = () => {
    setPickerOpen(false);
    setMenuOpen(false);
    setReportOpen(false);
  };

  if (context === 'edu') return null;

  const refuse = (code: RivalPingErrorCode) => {
    setStatus({ kind: 'refused', code });
    onRefused?.(code);
  };

  const send = async (pingId: RivalPingId) => {
    setPickerOpen(false);
    if (isGuest) {
      refuse('sign_in_required');
      return;
    }
    setStatus({ kind: 'sent' });
    const result = await sendRivalPing(targetUserId, pingId, context);
    if (result.ok) {
      posthog.capture('rival_ping_sent', { pingId, context });
    } else {
      refuse(result.code);
    }
  };

  const block = async () => {
    closeSheets();
    const result = await blockUser(targetUserId);
    if (!result.success) return;
    posthog.capture('rival_ping_blocked', { context });
    setStatus({ kind: 'refused', code: 'blocked' });
  };

  // Report asks what happened first: a one-tap report right after a ping was filed by mistake more than once.
  const openReport = () => {
    setMenuOpen(false);
    setPickerOpen(false);
    setPickerOpen(false);
    setPickerOpen(false);
    setReportOpen(true);
    posthog.capture('rival_report_opened', { context });
  };

  const report = async (what: ReportWhat) => {
    setReportOpen(false);
    if (await reportRival(targetUserId, what)) {
      setReported(true);
      posthog.capture('rival_report_sent', { context, what });
    }
  };

  const refusal = status.kind === 'refused' ? status.code : null;
  // Icon mode stays tappable after a ping so Block and Report can still be reached from the same control.
  const sent = status.kind === 'sent';
  const disabled = status.kind === 'sent' || (refusal !== null && refusal !== 'sign_in_required' && refusal !== 'unavailable');

  return (
    <div className="relative inline-flex flex-col items-start gap-1">
      <div className="flex items-center gap-2">
        {iconOnly ? (
          <button
            type="button"
            data-testid="rival-ping-icon"
            aria-label={t('rivalPings.buttonLabel', { name: targetName })}
            aria-haspopup="dialog"
            aria-expanded={pickerOpen}
            onClick={() => setPickerOpen((o) => !o)}
            className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border-[1.5px] text-base leading-none transition-transform active:scale-95 ${sent ? 'border-neo-lime bg-neo-lime/15' : 'border-[#3a3a58] bg-[#1e1e36] text-neo-pink'}`}
          >
            {sent ? (
              <span aria-hidden="true">✅</span>
            ) : (
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#ff6bb3">
                <path d="M13 2 4 14h7l-1 8 10-14h-7l1-6z" />
              </svg>
            )}
          </button>
        ) : (
        <button
          type="button"
          aria-label={t('rivalPings.buttonLabel', { name: targetName })}
          aria-expanded={pickerOpen}
          disabled={disabled}
          onClick={() => {
            setMenuOpen(false);
            setPickerOpen((o) => !o);
          }}
          className={`${chip} ${status.kind === 'sent' ? 'bg-neo-lime' : compact ? 'bg-neo-yellow' : 'bg-neo-pink'} text-neo-black`}
        >
          <span aria-hidden="true">{status.kind === 'sent' ? '✅' : '⚡'}</span>
          <span>{status.kind === 'sent' ? t('rivalPings.sent') : t('rivalPings.button')}</span>
        </button>
        )}
        {!isGuest && !compact && !iconOnly && (
          <button
            type="button"
            aria-label={t('rivalPings.more')}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setPickerOpen(false);
              setMenuOpen((o) => !o);
            }}
            className={`${chip} min-w-[44px] bg-neo-cream px-2 text-neo-black`}
          >
            <span aria-hidden="true">⋯</span>
          </button>
        )}
      </div>

      {refusal && !compact && !iconOnly && (
        <p role="status" className="text-xs font-bold text-neo-yellow">
          {t(pingErrorKey(refusal))}
          {refusal === 'sign_in_required' && (
            <button type="button" onClick={() => setAuthOpen(true)} className="ms-2 min-h-[44px] underline">
              {t('rivalPings.signIn')}
            </button>
          )}
        </p>
      )}
      {reported && !iconOnly && <p role="status" className="text-xs font-bold text-neo-cyan">{t('rivalPings.reported')}</p>}

      {pickerOpen && (
        <PingSheet testId="rival-ping-sheet" label={t('rivalPings.pickerTitle', { name: targetName })} onClose={closeSheets}>
          <RivalPingPicker
            ids={pingsFor(context)}
            onPick={send}
            title={t('rivalPings.pickerTitle', { name: targetName })}
            disabled={iconOnly && disabled}
          />
          {iconOnly && refusal && (
            <p role="status" className="mt-2 text-sm font-bold text-neo-black">
              {t(pingErrorKey(refusal))}
              {refusal === 'sign_in_required' && (
                <button
                  type="button"
                  onClick={() => {
                    setPickerOpen(false);
                    setAuthOpen(true);
                  }}
                  className="ms-2 min-h-[44px] underline"
                >
                  {t('rivalPings.signIn')}
                </button>
              )}
            </p>
          )}
          {iconOnly && sent && (
            <p role="status" className="mt-2 text-sm font-bold text-neo-black">{t('rivalPings.sent')}</p>
          )}
          {iconOnly && reported && (
            <p role="status" className="mt-2 text-sm font-bold text-neo-black">{t('rivalPings.reported')}</p>
          )}
          {iconOnly && !isGuest && (
            <div className="mt-3 flex flex-col overflow-hidden rounded-xl border-2 border-neo-black">
              <button
                type="button"
                data-testid="rival-ping-icon-block"
                onClick={block}
                className="min-h-[44px] px-3 text-start font-bold text-neo-black hover:bg-neo-cream"
              >
                {t('rivalPings.block', { name: targetName })}
              </button>
              {!reported && (
                <button
                  type="button"
                  data-testid="rival-ping-icon-report"
                  onClick={openReport}
                  className="min-h-[44px] border-t-2 border-neo-black px-3 text-start font-bold text-neo-red hover:bg-neo-cream"
                >
                  {t('rivalPings.report')}
                </button>
              )}
            </div>
          )}
        </PingSheet>
      )}

      {menuOpen && (
        <PingSheet testId="rival-ping-menu" label={t('rivalPings.more')} onClose={closeSheets}>
          <div role="menu" className="flex flex-col overflow-hidden rounded-xl border-[3px] border-neo-black">
            <button role="menuitem" type="button" onClick={block} className="min-h-[44px] px-3 text-start font-bold text-neo-black hover:bg-neo-cream">
              {t('rivalPings.block', { name: targetName })}
            </button>
            {!reported && (
              <button role="menuitem" type="button" onClick={openReport} className="min-h-[44px] border-t-2 border-neo-black px-3 text-start font-bold text-neo-red hover:bg-neo-cream">
                {t('rivalPings.report')}
              </button>
            )}
          </div>
        </PingSheet>
      )}

      {reportOpen && (
        <PingSheet testId="rival-report-sheet" label={t('rivalPings.reportSheet.title', { name: targetName })} onClose={closeSheets}>
          <p className="text-base font-black text-neo-black">{t('rivalPings.reportSheet.title', { name: targetName })}</p>
          <p className="mt-1 text-sm text-neo-black/70">{t('rivalPings.reportSheet.hint')}</p>
          <div className="mt-3 flex flex-col gap-2">
            {(['mean', 'spam', 'other'] as const).map((what) => (
              <button key={what} type="button" onClick={() => void report(what)} className={`${chip} w-full justify-start bg-neo-white text-neo-black`}>
                {t(`rivalPings.reportSheet.${what}`)}
              </button>
            ))}
            <button type="button" onClick={() => void block()} className={`${chip} w-full justify-start bg-neo-cyan text-neo-black`}>
              {t('rivalPings.reportSheet.blockInstead', { name: targetName })}
            </button>
            <button type="button" onClick={closeSheets} className="min-h-[44px] font-bold text-neo-black underline">
              {t('rivalPings.reportSheet.cancel')}
            </button>
          </div>
        </PingSheet>
      )}

      {authOpen && <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="signup" />}
    </div>
  );
}

/**
 * The ping choices and the ... menu open as a sheet on top of the page. Results screens put the rival card inside
 * panels that clip their overflow (the daily results card does), so a dropdown anchored to the button was cut off
 * and tapping Ping looked like it did nothing.
 */
function PingSheet({ label, testId, onClose, children }: { label: string; testId: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (typeof document === 'undefined') return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-testid={testId}
      className="fixed inset-0 z-80 flex items-end justify-center bg-neo-navy/80 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:pb-0"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border-[3px] border-neo-black bg-neo-white p-3 shadow-hard-lg">{children}</div>
    </div>,
    document.body,
  );
}

export default RivalPingButton;
