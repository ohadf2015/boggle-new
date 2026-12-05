'use client';

import { useCallback, useEffect, useState } from 'react';
import { cachedAdminJson } from '@/lib/admin/adminJsonCache';
import { useLanguage } from '@/contexts/LanguageContext';
import { MUTED, PANEL } from '../shared/panelStyles';

interface Counts {
  started: number;
  finished: number;
  players: number;
}

interface HolidayStats {
  totals: Counts & { signedIn: number };
  games: (Counts & { game: string; signedIn: number })[];
  days: (Counts & { day: string })[];
  season: { eventDays: number; dailyBoard: number; arcadeCoins: number };
}

export function HolidayStatsPanel({ authToken }: { authToken: string }) {
  const { t, language } = useLanguage();
  const [data, setData] = useState<HolidayStats | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    return cachedAdminJson<HolidayStats>('/api/admin/holiday-stats', authToken).then(setData, () => setFailed(true));
  }, [authToken]);

  useEffect(() => {
    void load();
  }, [load]);

  if (failed) {
    return (
      <div role="alert" className="flex items-center justify-between gap-3 rounded border-2 border-neo-red p-3 text-sm text-neo-red">
        {t('admin.holidayStats.loadFailed', 'Could not load the holiday numbers.')}
        <button type="button" onClick={() => void load()} className="font-semibold underline">{t('common.retry', 'Retry')}</button>
      </div>
    );
  }
  if (!data) return <div className="h-28 animate-pulse rounded bg-neo-navy-elevated/30" />;

  const n = (v: number) => v.toLocaleString(language);
  const { totals, games, days, season } = data;
  const tiles: [string, string, number][] = [
    ['started', t('admin.holidayStats.started', 'Games started'), totals.started],
    ['finished', t('admin.holidayStats.finished', 'Games finished'), totals.finished],
    ['players', t('admin.holidayStats.players', 'Players'), totals.players],
    ['signed-in', t('admin.holidayStats.signedIn', 'Signed in'), totals.signedIn],
    ['event-days', t('admin.holidayStats.eventDays', 'Lit an event day'), season.eventDays],
    ['daily-board', t('admin.holidayStats.dailyBoard', 'Played the holiday daily board'), season.dailyBoard],
    ['coins', t('admin.holidayStats.coins', 'Arcade coins paid'), season.arcadeCoins],
  ];
  const head = [t('admin.holidayStats.started', 'Games started'), t('admin.holidayStats.finished', 'Games finished'), t('admin.holidayStats.players', 'Players')];

  const table = (label: string, rows: (Counts & { key: string })[], prefix: string) => (
    <table className="w-full text-sm text-neo-cream tabular-nums">
      <thead>
        <tr className={`text-xs ${MUTED}`}>
          <th className="py-1 text-start font-bold">{label}</th>
          {head.map((h) => <th key={h} className="py-1 text-end font-bold">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} data-testid={`${prefix}-${r.key}`} className="border-t border-neo-cream/15">
            <td dir="ltr" className="py-1 text-start">{r.key}</td>
            <td className="py-1 text-end">{n(r.started)}</td>
            <td className="py-1 text-end">{n(r.finished)}</td>
            <td className="py-1 text-end">{n(r.players)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(([id, label, value]) => (
          <div key={id} data-testid={`holiday-${id}`} className={PANEL}>
            <div className="font-neo-display text-2xl leading-tight text-neo-white tabular-nums">{n(value)}</div>
            <div className={`text-xs ${MUTED}`}>{label}</div>
          </div>
        ))}
      </div>
      {games.length === 0 ? (
        <p className="text-sm text-neo-cream">{t('admin.holidayStats.empty', 'No holiday games yet.')}</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className={PANEL}>{table(t('admin.holidayStats.game', 'Game'), games.map((g) => ({ ...g, key: g.game })), 'holiday-game')}</div>
          <div className={PANEL}>{table(t('admin.holidayStats.day', 'Day (last 14 played)'), days.map((d) => ({ ...d, key: d.day })), 'holiday-day')}</div>
        </div>
      )}
      <p className={`text-[11px] ${MUTED}`}>{t('admin.holidayStats.note', 'Since November 1, guests included, admin and test accounts left out. Big-screen party rounds are counted since December 5, 2026, once per big screen, not per phone.')}</p>
    </div>
  );
}
