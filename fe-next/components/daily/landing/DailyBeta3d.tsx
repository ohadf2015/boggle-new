'use client';

import { useLayoutEffect, useState } from 'react';
import Link from 'next/link';
import { PressSurface } from '@/components/motion/PressSurface';
import { doneDaily } from '@/components/v2/dailyMark';
import { DAILY_GAMES } from '@/shared/v2/types';
import type { Language } from '@/types';
import { hasPlayedWordHuntToday } from '@/utils/dailyChallenge/storage';
import { trackGrowthEvent } from '@/utils/growthTracking';

/** Languages the 3D games can be played in. */
const SPEAKS = ['en', 'he'];

type Extra = { id: string; href: string; art: string; titleKey: string };

const PARTY: Extra[] = DAILY_GAMES.map((game) => ({ id: game, href: `/v2?daily=${game}`, art: `/v2/${game}.webp`, titleKey: `daily.hub.beta3d.${game}` }));
const WORD_HUNT: Extra = { id: 'word-hunt', href: '/daily/word-hunt', art: '/daily/modes/word-hunt.webp', titleKey: 'daily.wordHunt.title' };

function playedToday(lang: string, day: string): string[] {
  const hunt = (() => { try { return hasPlayedWordHuntToday(lang as Language); } catch { return false; } })();
  return [...doneDaily(day), ...(hunt ? [WORD_HUNT.id] : [])];
}

/**
 * More daily games, for whoever wants them. Not part of the day's quests or
 * chest. Where Blast 3D is a daily of its own, Word Hunt moves in here.
 */
export function DailyBeta3d({ lang, day, t, blastIsDaily = false }: { lang: string; day: string; t: (key: string) => string; blastIsDaily?: boolean }) {
  const [done, setDone] = useState<string[]>([]);
  useLayoutEffect(() => setDone(playedToday(lang, day)), [lang, day]);
  if (!SPEAKS.includes(lang)) return null;
  const games = blastIsDaily ? [WORD_HUNT, ...PARTY.filter((g) => g.id !== 'run')] : PARTY;
  return (
    <section className="w-full" data-testid="daily-beta3d" aria-labelledby="daily-beta3d-title">
      <h2 id="daily-beta3d-title" className="text-balance font-neo-display text-lg font-bold text-neo-cream">
        {blastIsDaily ? t('daily.hub.moreToday.title') : <>{t('daily.hub.beta3d.title')} <span className="inline-block rounded-md bg-neo-cyan px-2 align-middle text-sm text-black">{t('daily.hub.beta3d.tag')}</span></>}
      </h2>
      <p className="mt-1 text-sm font-medium text-neo-cream/80">{t(blastIsDaily ? 'daily.hub.moreToday.line' : 'daily.hub.beta3d.line')}</p>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {games.map((game) => (
          <li key={game.id}>
            <PressSurface asChild lip={4}>
              <Link
                href={`/${lang}${game.href}`}
                prefetch={false}
                onClick={() => trackGrowthEvent('daily_beta_selected', { mode: game.id, played: done.includes(game.id) })}
                className="flex h-full flex-col gap-2 rounded-2xl border-[3px] border-black bg-neo-cream p-3 text-start text-black"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a small picture, already the right size */}
                <img src={game.art} alt="" width={132} height={99} loading="lazy" decoding="async" className="aspect-4/3 w-full rounded-xl border-[3px] border-black object-cover" />
                <span className="font-neo-display text-base font-bold leading-tight">{t(game.titleKey)}</span>
                <span className="mt-auto text-sm font-bold underline underline-offset-4">{t(done.includes(game.id) ? 'daily.hub.beta3d.done' : 'daily.hub.beta3d.play')}</span>
              </Link>
            </PressSurface>
          </li>
        ))}
      </ul>
    </section>
  );
}
