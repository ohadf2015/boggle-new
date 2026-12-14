'use client';

import Link from 'next/link';
import type { ActionView, CasePerson, ReportCase, TimelineEvent } from '@/lib/admin/reportCases';
import { getRivalPing } from '@/lib/rivals/pings';
import { ReportCaseActions, type ActRequest } from './ReportCaseActions';

type T = (k: string, p?: Record<string, string | number>) => string;
const DAY_MS = 86_400_000;

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-neo-yellow text-neo-black',
  reviewed: 'bg-neo-cyan text-neo-black',
  actioned: 'bg-neo-lime text-neo-black',
  dismissed: 'bg-slate-600 text-neo-white',
};
const REASON_KEY: Record<string, string> = { harassment: 'rHarassment', spam: 'rSpam', inappropriate: 'rInappropriate', other: 'rOther' };
const ACTION_KEY: Record<string, string> = { warn: 'aWarn', mute_pings: 'aMute', contact_block: 'aContact', suspend: 'aSuspend', ban: 'aBan' };
const chip = 'rounded-md border-2 border-neo-black px-2 py-0.5 text-xs font-black';

export interface CardProps {
  c: ReportCase;
  tt: T;
  language: string;
  fmt: (iso: string) => string;
  fmtDay: (iso: string) => string;
  busy: boolean;
  toast: { text: string; actionId: string | null } | null;
  onStatus: (c: ReportCase, status: string) => void;
  onAct: (c: ReportCase, req: ActRequest) => void;
  onUndo: (actionId: string) => void;
}

export function ReportCaseCard({ c, tt, language, fmt, fmtDay, busy, toast, onStatus, onAct, onUndo }: CardProps) {
  const rep = c.reporter;
  const tgt = c.reported;
  const repName = rep?.name ?? tt('admin.playerReports.deletedPlayer');
  const tgtName = tgt?.name ?? tt('admin.playerReports.deletedPlayer');
  const nameOf = (side: 'reporter' | 'reported') => (side === 'reporter' ? repName : tgtName);
  const otherOf = (side: 'reporter' | 'reported') => (side === 'reporter' ? tgtName : repName);
  const statusLabel = ['pending', 'reviewed', 'actioned', 'dismissed'].includes(c.status) ? tt(`admin.playerReports.${c.status}`) : c.status;
  const offlineAtReport = !!tgt?.lastSeenAt && new Date(c.firstAt).getTime() - new Date(tgt.lastSeenAt).getTime() > DAY_MS;

  const event = (e: TimelineEvent) => {
    switch (e.kind) {
      case 'ping': {
        const p = getRivalPing(e.pingId);
        const ping = p ? `${p.emoji} “${tt(p.textKey)}”` : e.pingId;
        return { dot: '⚡', tone: 'bg-neo-cyan', text: tt('admin.playerReports.evPing', { from: nameOf(e.from), to: otherOf(e.from), ping }) };
      }
      case 'message':
        return { dot: '💬', tone: 'bg-neo-white', text: tt('admin.playerReports.evMessage', { from: nameOf(e.from), to: otherOf(e.from), text: `“${e.text}”` }) };
      case 'game':
        return { dot: '🎮', tone: 'bg-neo-lime', text: tt('admin.playerReports.evGame') };
      case 'friends':
        return { dot: '🤝', tone: 'bg-neo-yellow', text: tt('admin.playerReports.evFriends', { status: friendLabel(e.status) }) };
      default:
        return { dot: '🚩', tone: 'bg-neo-pink', text: tt('admin.playerReports.evReport', { from: repName, to: tgtName }) };
    }
  };
  const friendLabel = (s: string | null) =>
    s === 'accepted' ? tt('admin.playerReports.yes') : s === 'pending' ? tt('admin.playerReports.friendPending') : s === 'blocked' ? tt('admin.playerReports.friendBlocked') : tt('admin.playerReports.no');

  const actionLine = (a: ActionView) => {
    const otherName = a.otherPlayerId === rep?.id ? repName : a.otherPlayerId === tgt?.id ? tgtName : '';
    const label = tt(`admin.playerReports.${ACTION_KEY[a.type] ?? 'aWarn'}`, { other: otherName });
    const when = a.active ? (a.expiresAt ? tt('admin.playerReports.until', { date: fmtDay(a.expiresAt) }) : '') : tt('admin.playerReports.ended');
    return (
      <li key={a.id} className="flex items-center justify-between gap-2 py-0.5">
        <span className={a.active ? 'text-neo-white' : 'text-slate-500 line-through'}>
          {label} {when ? <span className="text-slate-400">· {when}</span> : null}
        </span>
        {a.active ? (
          <button type="button" disabled={busy} onClick={() => onUndo(a.id)} className="min-h-[32px] font-black text-neo-lime underline disabled:opacity-50">
            {tt('admin.playerReports.undo')}
          </button>
        ) : null}
      </li>
    );
  };

  const tile = (role: string, p: CasePerson | null, rows: Array<[string, string | number, boolean?]>) => (
    <div className="min-w-0 rounded-xl border-2 border-neo-black bg-neo-navy p-2.5 shadow-hard-lg">
      <div className="text-[10px] font-black uppercase tracking-wide text-slate-400">{role}</div>
      {p ? (
        <Link href={`/${language}/admin/players/${p.id}`} dir="auto" className="block truncate text-base font-black text-neo-cyan hover:underline" data-testid="report-person-link">
          {p.name}
        </Link>
      ) : (
        <span className="text-slate-400">{tt('admin.playerReports.deletedPlayer')}</span>
      )}
      <dl className="mt-1 text-xs">
        {rows.map(([k, v, hot]) => (
          <div key={k} className="flex justify-between gap-2 border-t border-dashed border-slate-700 py-0.5">
            <dt className="text-slate-300">{k}</dt>
            <dd className={`font-black ${hot ? 'text-neo-yellow' : 'text-neo-white'}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
  const personRows = (p: CasePerson | null, reporter: boolean): Array<[string, string | number, boolean?]> =>
    p
      ? [
          [tt('admin.playerReports.joined'), p.joinedAt ? fmtDay(p.joinedAt) : '–'],
          [tt('admin.playerReports.level'), p.level ?? '–'],
          [tt('admin.playerReports.games'), p.games ?? '–'],
          ...(reporter ? [] : [[tt('admin.playerReports.lastSeen'), p.lastSeenAt ? fmtDay(p.lastSeenAt) : '–', offlineAtReport] as [string, string, boolean]]),
          [tt('admin.playerReports.reportsMade'), p.reportsMade, reporter && p.reportsMade > 1],
          [tt('admin.playerReports.reportsReceived'), p.reportsReceived, !reporter && p.distinctReporters > 1],
          [tt('admin.playerReports.pingsSent'), p.pingsSent],
        ]
      : [];

  const stat = (n: number, label: string) => (
    <div className="rounded-lg border-2 border-slate-700 bg-neo-navy-light px-1 py-1.5 text-center">
      <div className={`text-lg font-black ${n ? 'text-neo-white' : 'text-slate-500'}`}>{n}</div>
      <div className="text-[10px] leading-tight text-slate-400">{label}</div>
    </div>
  );

  return (
    <article data-testid="report-card" className="rounded-2xl border-[3px] border-neo-black bg-neo-navy-light p-3.5 shadow-hard-xl">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`${chip} ${c.reason === 'harassment' ? 'bg-neo-pink text-neo-black' : 'bg-slate-600 text-neo-white'}`}>
          {REASON_KEY[c.reason] ? tt(`admin.playerReports.${REASON_KEY[c.reason]}`) : c.reason}
        </span>
        <span className={`${chip} ${STATUS_STYLE[c.status] ?? 'bg-slate-600 text-neo-white'}`}>{statusLabel}</span>
        {c.reportIds.length > 1 ? (
          <span className={`${chip} bg-neo-white text-neo-black`} data-testid="report-group-count">
            {tt('admin.playerReports.grouped', { count: c.reportIds.length })}
          </span>
        ) : null}
      </div>
      <p className="mt-1.5 text-xs text-slate-400">
        <time dateTime={c.firstAt}>{fmt(c.firstAt)}</time>
        {c.reportIds.length > 1 ? <> – <time dateTime={c.lastAt}>{fmt(c.lastAt)}</time></> : null}
        {c.context === 'rival_ping' ? ` · ${tt('admin.playerReports.fromRivalCard')}` : c.context ? <span dir="auto"> · {c.context}</span> : null}
        {c.gameCode ? <span className="font-mono"> · {c.gameCode}</span> : null}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {tile(tt('admin.playerReports.reporter'), rep, personRows(rep, true))}
        {tile(tt('admin.playerReports.reported'), tgt, personRows(tgt, false))}
      </div>

      {tgt ? (
        <div className="mt-2 rounded-xl border-2 border-slate-700 p-2 text-xs" data-testid="report-admin-steps">
          <span className="font-black text-slate-400">{tt('admin.playerReports.pastActions')}: </span>
          {tgt.actions.length ? <ul className="mt-1">{tgt.actions.map(actionLine)}</ul> : <span className="text-neo-white">{tt('admin.playerReports.none')}</span>}
        </div>
      ) : null}

      {c.excerpt ? (
        <blockquote dir="auto" data-testid="report-excerpt" className="mt-3 rounded-lg border-s-4 border-neo-pink bg-neo-navy px-3 py-2 text-sm text-neo-white">
          <span className="block text-[10px] font-black uppercase text-slate-400">{tt('admin.playerReports.messageExcerpt')}</span>
          {c.excerpt.senderName ? <span className="font-bold">{c.excerpt.senderName}: </span> : null}
          {c.excerpt.text}
        </blockquote>
      ) : null}

      {rep && tgt ? (
        <section className="mt-3 rounded-xl border-2 border-neo-black bg-neo-navy p-2.5" data-testid="report-between">
          <h3 className="text-[11px] font-black uppercase tracking-wide text-slate-400">{tt('admin.playerReports.between')}</h3>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5">
            {stat(c.between.pingsToReporter, tt('admin.playerReports.statPings', { from: tgtName, to: repName }))}
            {stat(c.between.pingsFromReporter, tt('admin.playerReports.statPings', { from: repName, to: tgtName }))}
            {stat(c.between.gamesTogether, tt('admin.playerReports.statGames'))}
            {stat(c.between.messagesToReporter + c.between.messagesFromReporter, tt('admin.playerReports.statMessages'))}
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            {tt('admin.playerReports.friendsLabel')}: {friendLabel(c.between.friendStatus)} · {tt('admin.playerReports.sameClass')}:{' '}
            {c.between.sameClass ? tt('admin.playerReports.yes') : tt('admin.playerReports.no')}
          </p>
          <h3 className="mt-2 text-[11px] font-black uppercase tracking-wide text-slate-400">{tt('admin.playerReports.timeline')}</h3>
          <ol className="mt-1" data-testid="report-timeline">
            {c.timeline.map((e, i) => {
              const ev = event(e);
              return (
                <li key={`${e.kind}-${e.at}-${i}`} className="flex items-start gap-2 py-1 text-sm">
                  <span aria-hidden="true" className={`flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 border-neo-black text-xs ${ev.tone}`}>
                    {ev.dot}
                  </span>
                  <span className="min-w-0">
                    <time dateTime={e.at} className="block text-[11px] tabular-nums text-slate-400">{fmt(e.at)}</time>
                    <span dir="auto" className="text-neo-white">{ev.text}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {c.flags.noContact ? (
        <div className="mt-3 rounded-xl border-[3px] border-neo-black bg-neo-lime p-2.5 text-sm text-neo-black shadow-hard-lg" data-testid="report-flag-no-contact">
          <p className="font-black">✓ {tt('admin.playerReports.flagNoContact', { from: tgtName, to: repName })}</p>
          <p>
            {tt('admin.playerReports.flagNoContactBody', { from: tgtName, to: repName })}
            {c.flags.afterOwnPingSeconds !== null ? ` ${tt('admin.playerReports.flagAfterPing', { seconds: c.flags.afterOwnPingSeconds, from: repName, to: tgtName })}` : ''}
          </p>
        </div>
      ) : c.flags.afterOwnPingSeconds !== null ? (
        <p className="mt-3 text-sm text-neo-yellow">{tt('admin.playerReports.flagAfterPing', { seconds: c.flags.afterOwnPingSeconds, from: repName, to: tgtName })}</p>
      ) : null}
      {c.flags.reporterPattern.slice(0, 3).map((h) => (
        <p key={h.at} className="mt-1.5 text-xs text-slate-300" data-testid="report-flag-pattern">
          ↻ {tt('admin.playerReports.flagPattern', { from: repName, to: h.name, date: fmtDay(h.at), seconds: h.seconds })}
        </p>
      ))}
      {tgt && tgt.distinctReporters > 1 ? (
        <p className="mt-1.5 text-sm font-bold text-neo-pink">{tt('admin.playerReports.flagManyReporters', { count: tgt.distinctReporters, name: tgtName })}</p>
      ) : null}

      <ReportCaseActions c={c} tt={tt} busy={busy} onStatus={(s) => onStatus(c, s)} onAct={(req) => onAct(c, req)} />

      {toast ? (
        <div role="status" className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-neo-black px-3 py-2 text-sm text-neo-white">
          <span>✓ {toast.text}</span>
          {toast.actionId ? (
            <button type="button" disabled={busy} onClick={() => onUndo(toast.actionId!)} className="min-h-[36px] font-black text-neo-lime">
              {tt('admin.playerReports.undo')}
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
