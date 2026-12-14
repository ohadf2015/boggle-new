'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { fetchWithAuth } from '@/utils/authFetch';
import { viewerTimeZone } from '@/lib/admin/viewerTimeZone';
import type { ReportCase } from '@/lib/admin/reportCases';
import { ReportCaseCard } from './ReportCaseCard';
import type { ActRequest } from './ReportCaseActions';

type Filter = 'all' | 'pending' | 'reviewed' | 'actioned' | 'dismissed';
const FILTERS: Filter[] = ['all', 'pending', 'reviewed', 'actioned', 'dismissed'];
const ACT_DONE_KEY: Record<string, string> = { warn: 'aWarn', mute_pings: 'aMute', contact_block: 'aContact', suspend: 'aSuspend', ban: 'aBan' };

export function PlayerReportsQueue() {
  const { t, language } = useLanguage();
  const tt = t as (k: string, p?: Record<string, string | number>) => string;
  const [filter, setFilter] = useState<Filter>('pending');
  const [items, setItems] = useState<ReportCase[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ key: string; text: string; actionId: string | null } | null>(null);
  const [tz, setTz] = useState('UTC');

  useEffect(() => {
    setTz(viewerTimeZone());
  }, []);

  // The translator is read through a ref so an unstable `t` can never re-trigger loads.
  const ttRef = useRef(tt);
  ttRef.current = tt;

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetchWithAuth(`/api/admin/reports?status=${filter}`);
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json();
      setItems(j.items ?? []);
      setCounts(j.counts ?? {});
    } catch {
      setItems([]);
      setError(ttRef.current('admin.playerReports.loadError'));
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (key: string, req: () => Promise<Response>, errorKey: string): Promise<Record<string, unknown> | null> => {
    if (busy) return null;
    setBusy(key);
    setError(null);
    try {
      const res = await req();
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      await load();
      return body;
    } catch {
      setError(tt(errorKey));
      return null;
    } finally {
      setBusy(null);
    }
  };

  const setStatus = async (c: ReportCase, status: string) => {
    const done = await run(
      c.key,
      () => fetchWithAuth('/api/admin/reports', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: c.reportIds, status }) }),
      'admin.playerReports.updateError',
    );
    if (done) setToast(null);
  };

  const act = async (c: ReportCase, req: ActRequest) => {
    if (!c.reported) return;
    const body = {
      action: req.action,
      days: req.days,
      targetId: c.reported.id,
      otherId: req.action === 'contact_block' ? c.reporter?.id : undefined,
      reportIds: c.reportIds,
    };
    const done = await run(
      c.key,
      () => fetchWithAuth('/api/admin/reports/actions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
      'admin.playerReports.actionError',
    );
    if (done) {
      const what = tt(`admin.playerReports.${ACT_DONE_KEY[req.action]}`, { other: c.reporter?.name ?? '' });
      setToast({ key: c.key, text: tt('admin.playerReports.done', { what }), actionId: typeof done.actionId === 'string' ? done.actionId : null });
    }
  };

  const undo = async (actionId: string) => {
    const done = await run(actionId, () => fetchWithAuth(`/api/admin/reports/actions?id=${actionId}`, { method: 'DELETE' }), 'admin.playerReports.actionError');
    if (done) setToast(null);
  };

  const format = (iso: string, withTime: boolean) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    try {
      return new Intl.DateTimeFormat(language, {
        timeZone: tz,
        year: withTime ? undefined : 'numeric',
        month: 'short',
        day: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit', second: '2-digit' } : {}),
      }).format(d);
    } catch {
      return d.toISOString();
    }
  };

  // A toast follows its case: after an action the reports leave "pending", so keep it on the filtered list too.
  const toastFor = (c: ReportCase) => (toast && toast.key === c.key ? toast : null);
  const orphanToast = toast && items && !items.some((c) => c.key === toast.key) ? toast : null;

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6" data-testid="player-reports">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-neo-white">{tt('admin.playerReports.title')}</h1>
          <p className="mt-1 text-sm text-slate-400">{tt('admin.playerReports.subtitle')}</p>
          <p className="mt-0.5 text-xs text-slate-500">{tt('admin.playerReports.tzNote', { tz })}</p>
        </div>
        <button type="button" onClick={() => void load()} className="min-h-[40px] rounded-lg border-2 border-neo-black bg-neo-lime px-3 py-1 text-sm font-black text-neo-black shadow-hard-lg">
          {tt('admin.playerReports.refresh')}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={tt('admin.playerReports.status')}>
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            data-testid={`reports-filter-${f}`}
            onClick={() => setFilter(f)}
            className={`min-h-[40px] rounded-full border-2 px-3 py-1 text-sm font-bold ${filter === f ? 'border-neo-lime bg-neo-lime text-neo-navy' : 'border-slate-600 text-neo-white'}`}
          >
            {tt(`admin.playerReports.${f}`)}
            {counts[f] !== undefined ? <span className="ms-1 opacity-70">({counts[f]})</span> : null}
          </button>
        ))}
      </div>

      {error ? <p className="mt-3 text-sm font-bold text-neo-pink" role="alert">{error}</p> : null}
      {orphanToast ? (
        <div role="status" className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-neo-black px-3 py-2 text-sm text-neo-white">
          <span>✓ {orphanToast.text}</span>
          {orphanToast.actionId ? (
            <button type="button" disabled={!!busy} onClick={() => void undo(orphanToast.actionId!)} className="min-h-[36px] font-black text-neo-lime">
              {tt('admin.playerReports.undo')}
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 grid gap-4">
        {items === null ? (
          <div className="p-6 text-center text-slate-400">…</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center text-slate-400">{tt('admin.playerReports.empty')}</div>
        ) : (
          items.map((c) => (
            <ReportCaseCard
              key={c.key}
              c={c}
              tt={tt}
              language={language}
              fmt={(iso) => format(iso, true)}
              fmtDay={(iso) => format(iso, false)}
              busy={busy !== null}
              toast={toastFor(c)}
              onStatus={(cc, s) => void setStatus(cc, s)}
              onAct={(cc, r) => void act(cc, r)}
              onUndo={(id) => void undo(id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default PlayerReportsQueue;
