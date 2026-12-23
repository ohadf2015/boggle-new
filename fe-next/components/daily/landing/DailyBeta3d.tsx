'use client';

import { useLayoutEffect, useState } from 'react';
import Link from 'next/link';
import { PressSurface } from '@/components/motion/PressSurface';
import { doneDaily } from '@/components/v2/dailyMark';
import { DAILY_GAMES, type DailyGame } from '@/shared/v2/types';
import { trackGrowthEvent } from '@/utils/growthTracking';

/** Languages the 3D games can be played in. */
const SPEAKS = ['en', 'he'];

/** The 3D daily games, for whoever wants more. Not part of the day's quests or chest. */
export function DailyBeta3d({ lang, day, t }: { lang: string; day: string; t: (key: string) => string }) {
  const [done, setDone] = useState<DailyGame[]>([]);
  useLayoutEffect(() => setDone(doneDaily(day)), [day]);
  if (!SPEAKS.includes(lang)) return null;
  return (
    <section className="w-full" data-testid="daily-beta3d" aria-labelledby="daily-beta3d-title">
      <h2 id="daily-beta3d-title" className="text-balance font-neo-display text-lg font-bold text-neo-cream">
        {t('daily.hub.beta3d.title')} <span className="inline-block rounded-md bg-neo-cyan px-2 align-middle text-sm text-black">{t('daily.hub.beta3d.tag')}</span>
      </h2>
      <p className="mt-1 text-sm font-medium text-neo-cream/80">{t('daily.hub.beta3d.line')}</p>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {DAILY_GAMES.map((game) => (
          <li key={game}>
            <PressSurface asChild lip={4}>
              <Link
                href={`/${lang}/v2?daily=${game}`}
                prefetch={false}
                onClick={() => trackGrowthEvent('daily_beta_selected', { mode: game, played: done.includes(game) })}
                className="flex h-full flex-col gap-2 rounded-2xl border-[3px] border-black bg-neo-cream p-3 text-start text-black"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a small picture, already the right size */}
                <img src={`/v2/${game}.webp`} alt="" width={132} height={99} loading="lazy" decoding="async" className="aspect-4/3 w-full rounded-xl border-[3px] border-black object-cover" />
                <span className="font-neo-display text-base font-bold leading-tight">{t(`daily.hub.beta3d.${game}`)}</span>
                <span className="mt-auto text-sm font-bold underline underline-offset-4">{t(done.includes(game) ? 'daily.hub.beta3d.done' : 'daily.hub.beta3d.play')}</span>
              </Link>
            </PressSurface>
          </li>
        ))}
      </ul>
    </section>
  );
}
