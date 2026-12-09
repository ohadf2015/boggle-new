'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { fetchWithAuth } from '@/utils/authFetch';
import { viewerTimeZone } from '@/lib/admin/viewerTimeZone';
import type { PlayerReport } from '@/lib/admin/playerReports';

type Filter = 'all' | 'pending' | 'reviewed' | 'actioned' | 'dismissed';
const FILTERS: Filter[] = ['all', 'pending', 'reviewed', 'actioned', 'dismissed'];

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-neo-yellow text-neo-black',
  reviewed: 'bg-neo-cyan text-neo-black',
  actioned: 'bg-neo-lime text-neo-black',
  dismissed: 'bg-slate-600 text-neo-white',
};

export function PlayerReportsQueue() {
  const { t, language } = useLanguage();
  const tt = t as (k: string, p?: Record<string, string | number>) => string;
  const [filter, setFilter] = useState<Filter>('all');
  const [items, setItems] = useState<PlayerReport[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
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

  const setStatus = async (id: string, status: string) => {
    if (busy) return;
    setBusy(id);
    try {
      const res = await fetchWithAuth('/api/admin/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error(String(res.status));
      await load();
    } catch {
      setError(tt('admin.playerReports.updateError'));
    } finally {
      setBusy(null);
    }
  };

  const fmt = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    try {
      return new Intl.DateTimeFormat(language, {
        timeZone: tz,
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(d);
    } catch {
      return d.toISOString();
    }
  };

  const reasonLabel = (r: string) => {
    const key = { harassment: 'rHarassment', spam: 'rSpam', inappropriate: 'rInappropriate', other: 'rOther' }[r];
    return key ? tt(`admin.playerReports.${key}`) : r;
  };
  const typeLabel = (r: string) => {
    const key = { user: 'tUser', direct_message: 'tDm', room_chat: 'tRoom' }[r];
    return key ? tt(`admin.playerReports.${key}`) : r;
  };
  const statusLabel = (s: string) => (FILTERS.includes(s as Filter) && s !== 'all' ? tt(`admin.playerReports.${s}`) : s);

  const person = (p: PlayerReport['reported']) =>
    p ? (
      <Link href={`/${language}/admin/players/${p.id}`} className="font-bold text-neo-cyan hover:underline" data-testid="report-person-link">
        {p.name}
      </Link>
    ) : (
      <span className="text-slate-400">{tt('admin.playerReports.deletedPlayer')}</span>
    );

  return (
    <div className="mx-auto max-w-6xl p-6" data-testid="player-reports">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-neo-white">{tt('admin.playerReports.title')}</h1>
          <p className="mt-1 text-sm text-slate-400">{tt('admin.playerReports.subtitle')}</p>
          <p className="mt-0.5 text-xs text-slate-500">{tt('admin.playerReports.tzNote', { tz })}</p>
        </div>
        <button type="button" onClick={() => void load()} className="rounded bg-neo-lime px-3 py-1 text-sm font-bold text-neo-navy">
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
            className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${
              filter === f ? 'border-neo-lime bg-neo-lime text-neo-navy' : 'border-slate-600 text-neo-white'
            }`}
          >
            {tt(`admin.playerReports.${f}`)}
            {counts[f] !== undefined ? <span className="ms-1 opacity-70">({counts[f]})</span> : null}
          </button>
        ))}
      </div>

      {error ? <p className="mt-3 text-sm text-neo-pink">{error}</p> : null}

      <div className="mt-4 grid gap-3">
        {items === null ? (
          <div className="p-6 text-center text-slate-400">…</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center text-slate-400">{tt('admin.playerReports.empty')}</div>
        ) : (
          items.map((r) => (
            <article key={r.id} data-testid="report-card" className="rounded-neo border-2 border-slate-700 bg-neo-navy-light p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded px-2 py-0.5 text-xs font-bold ${r.reason === 'harassment' ? 'bg-neo-pink text-neo-black' : 'bg-slate-600 text-neo-white'}`}>
                  {reasonLabel(r.reason)}
                </span>
                <span className="rounded bg-neo-navy px-2 py-0.5 text-xs text-slate-300">{typeLabel(r.targetType)}</span>
                <span className={`rounded px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[r.status] ?? 'bg-slate-600 text-neo-white'}`}>{statusLabel(r.status)}</span>
                <time dateTime={r.createdAt} className="ms-auto text-xs text-slate-400">{fmt(r.createdAt)}</time>
              </div>

              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div className="flex gap-2">
                  <dt className="text-slate-400">{tt('admin.playerReports.reporter')}:</dt>
                  <dd>{person(r.reporter)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-slate-400">{tt('admin.playerReports.reported')}:</dt>
                  <dd>{person(r.reported)}</dd>
                </div>
                {r.gameCode ? (
                  <div className="flex gap-2">
                    <dt className="text-slate-400">{tt('admin.playerReports.room')}:</dt>
                    <dd className="font-mono text-neo-white">{r.gameCode}</dd>
                  </div>
                ) : null}
                {r.context ? (
                  <div className="flex gap-2">
                    <dt className="text-slate-400">{tt('admin.playerReports.context')}:</dt>
                    <dd dir="auto" className="text-neo-white">{r.context}</dd>
                  </div>
                ) : null}
              </dl>

              {r.excerpt ? (
                <blockquote dir="auto" data-testid="report-excerpt" className="mt-3 rounded border-s-4 border-neo-pink bg-neo-navy px-3 py-2 text-sm text-neo-white">
                  {r.excerpt.senderName ? <span className="font-bold">{r.excerpt.senderName}: </span> : null}
                  {r.excerpt.text}
                </blockquote>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-2">
                {r.status !== 'reviewed' ? (
                  <button type="button" disabled={busy === r.id} onClick={() => void setStatus(r.id, 'reviewed')} className="rounded border-2 border-neo-cyan px-3 py-1 text-xs font-bold text-neo-cyan disabled:opacity-50">
                    {tt('admin.playerReports.markReviewed')}
                  </button>
                ) : null}
                {r.status !== 'actioned' ? (
                  <button type="button" disabled={busy === r.id} onClick={() => void setStatus(r.id, 'actioned')} className="rounded border-2 border-neo-lime px-3 py-1 text-xs font-bold text-neo-lime disabled:opacity-50">
                    {tt('admin.playerReports.markActioned')}
                  </button>
                ) : null}
                {r.status !== 'dismissed' ? (
                  <button type="button" disabled={busy === r.id} onClick={() => void setStatus(r.id, 'dismissed')} className="rounded border-2 border-slate-500 px-3 py-1 text-xs font-bold text-slate-300 disabled:opacity-50">
                    {tt('admin.playerReports.markDismissed')}
                  </button>
                ) : null}
                {r.status !== 'pending' ? (
                  <button type="button" disabled={busy === r.id} onClick={() => void setStatus(r.id, 'pending')} className="rounded border-2 border-slate-500 px-3 py-1 text-xs font-bold text-slate-300 disabled:opacity-50">
                    {tt('admin.playerReports.reopen')}
                  </button>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default PlayerReportsQueue;
