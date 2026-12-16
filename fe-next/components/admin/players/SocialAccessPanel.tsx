'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { fetchWithAuth } from '@/utils/authFetch';

export interface SocialBlock {
  id: string;
  expiresAt: string | null;
}

interface Props {
  playerId: string;
  name: string;
  /** Live blocks; undefined when they could not be read. */
  blocks: SocialBlock[] | undefined;
}

const ENDPOINT = '/api/admin/reports/actions';
const DAYS = [null, 1, 7, 30] as const;
const btn = 'min-h-[44px] rounded-neo border-neo border-black px-3 py-2 text-sm font-bold shadow-hard disabled:opacity-50';

/** Block or unblock one player's social features. Games stay open to them. */
export function SocialAccessPanel({ playerId, name, blocks: initial }: Props) {
  const { t, language } = useLanguage();
  const [blocks, setBlocks] = useState(initial);
  const [confirming, setConfirming] = useState(false);
  const [days, setDays] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setFailed(false);
    try {
      await work();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const block = () =>
    run(async () => {
      const res = await fetchWithAuth(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'suspend', targetId: playerId, reportIds: [], days }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { actionId } = (await res.json()) as { actionId: string };
      setBlocks([{ id: actionId, expiresAt: days ? new Date(Date.now() + days * 86_400_000).toISOString() : null }]);
      setConfirming(false);
    });

  const unblock = () =>
    run(async () => {
      for (const b of blocks ?? []) {
        const res = await fetchWithAuth(`${ENDPOINT}?id=${b.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error(String(res.status));
        setBlocks((list) => list?.filter((x) => x.id !== b.id));
      }
    });

  const ends = blocks?.some((b) => !b.expiresAt) ? null : (blocks ?? []).map((b) => b.expiresAt as string).sort().pop() ?? null;

  return (
    <section id="social" data-testid="social-access" className="bg-neo-navy-light/50 rounded-neo border-neo border-black p-4">
      <h3 className="text-sm font-neo-display text-neo-white">{t('admin.player.social.title')}</h3>
      {blocks === undefined ? (
        <p role="alert" className="mt-1 text-sm text-neo-yellow">{t('admin.player.social.unknown')}</p>
      ) : blocks.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-neo-red">
            {ends
              ? t('admin.player.social.blockedUntil', { date: new Date(ends).toLocaleDateString(language) })
              : t('admin.player.social.blocked')}
          </p>
          <button type="button" data-testid="social-block-undo" disabled={busy} onClick={() => void unblock()} className={`${btn} bg-neo-lime text-neo-black`}>
            {t('admin.player.social.unblock')}
          </button>
        </div>
      ) : confirming ? (
        <div className="mt-2 space-y-3">
          <p className="text-sm text-neo-white">{t('admin.player.social.confirm', { name })}</p>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label={t('admin.player.social.duration')}
              value={days ?? ''}
              onChange={(e) => setDays(e.target.value ? Number(e.target.value) : null)}
              className="min-h-[44px] rounded-neo border-neo border-black bg-neo-navy px-2 text-sm text-neo-white"
            >
              {DAYS.map((d) => (
                <option key={d ?? 'open'} value={d ?? ''}>
                  {d ? t(`admin.playerReports.days${d}`) : t('admin.player.social.untilLifted')}
                </option>
              ))}
            </select>
            <button type="button" data-testid="social-block-confirm" disabled={busy} onClick={() => void block()} className={`${btn} bg-neo-red text-neo-black`}>
              {t('admin.player.social.block')}
            </button>
            <button type="button" disabled={busy} onClick={() => setConfirming(false)} className={`${btn} bg-neo-navy text-neo-white`}>
              {t('admin.playerReports.cancel')}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-300">{t('admin.player.social.open')}</p>
          <button type="button" data-testid="social-block-start" onClick={() => setConfirming(true)} className={`${btn} bg-neo-navy text-neo-red`}>
            {t('admin.player.social.block')}
          </button>
        </div>
      )}
      {failed ? <p role="alert" className="mt-2 text-sm font-bold text-neo-pink">{t('admin.playerReports.actionError')}</p> : null}
    </section>
  );
}
