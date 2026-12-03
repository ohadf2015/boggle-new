'use client';

import React from 'react';
import { Trophy } from 'lucide-react';
import type { ChaseStanding } from './huntChase';

type TFn = (key: string, params?: Record<string, string | number>) => string;

const KEY: Record<ChaseStanding['kind'], string> = {
  lead: 'wordHunt.survival.chase.lead',
  behind: 'wordHunt.survival.chase.behind',
  topTen: 'wordHunt.survival.chase.topTen',
};

export function HuntChaseChip({ standing, t }: { standing: ChaseStanding | null; t: TFn }) {
  if (!standing) return null;
  const { kind, ...params } = standing;
  return (
    <span
      key={kind === 'behind' ? `${kind}-${standing.rank}` : kind}
      data-testid="hunt-chase"
      data-kind={kind}
      title={t('wordHunt.survival.chase.explain')}
      className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border-2 border-neo-black bg-neo-navy-light px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-neo-white shadow-hard-sm animate-neo-pop"
    >
      <Trophy aria-hidden="true" className={kind === 'lead' ? 'h-3.5 w-3.5 shrink-0 text-neo-yellow max-[379px]:hidden' : 'h-3.5 w-3.5 shrink-0 text-neo-cyan max-[379px]:hidden'} />
      <span data-chase-text="" className="line-clamp-2 text-center leading-tight">{t(KEY[kind], kind === 'lead' ? undefined : params)}</span>
    </span>
  );
}
