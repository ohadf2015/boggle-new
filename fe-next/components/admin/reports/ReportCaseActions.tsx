'use client';

import { useState } from 'react';
import type { ReportCase } from '@/lib/admin/reportCases';
import type { CaseAction } from '@/lib/admin/reportActions';

type T = (k: string, p?: Record<string, string | number>) => string;
export interface ActRequest {
  action: CaseAction;
  days?: number;
}

const btn = 'min-h-[44px] rounded-xl border-2 border-neo-black px-3 py-2 text-sm font-black shadow-hard-lg transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50';
const SUSPEND_DAYS = [1, 7, 30] as const;

/** The action row of a report case card. Status buttons change the reports; the rest act on the reported player. */
export function ReportCaseActions({
  c,
  tt,
  busy,
  onStatus,
  onAct,
}: {
  c: ReportCase;
  tt: T;
  busy: boolean;
  onStatus: (status: string) => void;
  onAct: (req: ActRequest) => void;
}) {
  const [more, setMore] = useState(false);
  const [confirmBan, setConfirmBan] = useState(false);
  const target = c.reported;
  const other = c.reporter;

  if (c.status !== 'pending') {
    return (
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => onStatus('pending')} className={`${btn} bg-transparent text-neo-white shadow-none border-slate-500`}>
          {tt('admin.playerReports.reopen')}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3" data-testid="report-case-actions">
      <div className="flex flex-wrap gap-2">
        {c.flags.noContact ? (
          <button type="button" disabled={busy} onClick={() => onStatus('dismissed')} className={`${btn} w-full bg-neo-lime text-neo-black`} data-testid="report-close-no-contact">
            {tt('admin.playerReports.actCloseNoContact')}
          </button>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => onStatus('reviewed')} className={`${btn} bg-neo-lime text-neo-black`}>
              {tt('admin.playerReports.markReviewed')}
            </button>
            <button type="button" disabled={busy} onClick={() => onStatus('dismissed')} className={`${btn} bg-transparent text-neo-white shadow-none border-slate-500`}>
              {tt('admin.playerReports.markDismissed')}
            </button>
          </>
        )}
        {target ? (
          <>
            <button type="button" disabled={busy} onClick={() => onAct({ action: 'warn' })} className={`${btn} bg-neo-yellow text-neo-black`}>
              {tt('admin.playerReports.actWarn', { name: target.name })}
            </button>
            {other ? (
              <button type="button" disabled={busy} onClick={() => onAct({ action: 'contact_block' })} className={`${btn} bg-neo-cyan text-neo-black`}>
                {tt('admin.playerReports.actContactBlock', { name: target.name, other: other.name })}
              </button>
            ) : null}
            <button type="button" disabled={busy} onClick={() => onAct({ action: 'mute_pings', days: 7 })} className={`${btn} bg-neo-white text-neo-black`}>
              {tt('admin.playerReports.actMute', { name: target.name })}
            </button>
            <button
              type="button"
              aria-expanded={more}
              onClick={() => setMore((m) => !m)}
              className={`${btn} bg-transparent text-neo-white shadow-none border-slate-500`}
            >
              {tt('admin.playerReports.actMore')}
            </button>
          </>
        ) : null}
      </div>

      {more && target ? (
        <div className="mt-3 rounded-xl border-[3px] border-neo-black bg-neo-cream p-3 text-neo-black shadow-hard-xl" data-testid="report-more-actions">
          <p className="text-sm font-black">{tt('admin.playerReports.actSuspend')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SUSPEND_DAYS.map((d) => (
              <button key={d} type="button" disabled={busy} onClick={() => onAct({ action: 'suspend', days: d })} className={`${btn} bg-neo-white text-neo-black`}>
                {tt(`admin.playerReports.days${d}`)}
              </button>
            ))}
          </div>
          {confirmBan ? (
            <div className="mt-3 rounded-xl border-2 border-neo-black bg-neo-pink/20 p-3" role="alertdialog" aria-label={tt('admin.playerReports.actBan')}>
              <p className="text-sm font-bold">{tt('admin.playerReports.banConfirm', { name: target.name })}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" disabled={busy} onClick={() => onAct({ action: 'ban' })} className={`${btn} bg-neo-red text-neo-black`}>
                  {tt('admin.playerReports.confirmBan')}
                </button>
                <button type="button" onClick={() => setConfirmBan(false)} className={`${btn} bg-neo-white text-neo-black`}>
                  {tt('admin.playerReports.cancel')}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmBan(true)} className={`${btn} mt-3 w-full bg-neo-pink/20 text-neo-black`}>
              {tt('admin.playerReports.actBan')}
            </button>
          )}
        </div>
      ) : null}
      <p className="mt-2 text-xs text-slate-400">{tt('admin.playerReports.actionsNote')}</p>
    </div>
  );
}
