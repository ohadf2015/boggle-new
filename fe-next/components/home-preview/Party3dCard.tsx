'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { PressSurface } from '@/components/motion/PressSurface';
import { trackLandingCtaClick } from '@/utils/growthTracking';

/** The Growth Radar test that decides who sees the card. No test running: nobody does. */
export const PARTY3D_TEST = 'party3d-home-card';
const GAMES = ['blast', 'globe', 'run', 'rarest'];
/** The games play in English and Hebrew only. */
const LANGS = ['en', 'he'];

type Flags = { getFlag?: (key: string) => string | null | undefined };

export function Party3dCard({ lang, t }: { lang: string; t: (key: string) => string }) {
  const slot = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const speaks = LANGS.includes(lang);

  useEffect(() => {
    const el = slot.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let on = true;
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      const w = window as unknown as { grq?: { push: (cb: (gr: Flags) => void) => unknown } };
      w.grq = w.grq || ([] as unknown as NonNullable<typeof w.grq>);
      w.grq.push((gr) => {
        // Reading the flag counts the visitor in, so whoever is already looking here is left out of both halves.
        if (!on || el.getBoundingClientRect().top < window.innerHeight) return;
        setShow(gr?.getFlag?.(PARTY3D_TEST) === 'card');
      });
    }, { rootMargin: '0px 0px 200px 0px' });
    seen.observe(el);
    return () => { on = false; seen.disconnect(); };
  }, [speaks]);

  if (!speaks) return null;
  return (
    <div ref={slot} data-testid="hp-party3d" className={show ? 'pt-6 lg:pt-10' : undefined}>
      {show ? (
        <PressSurface asChild lip={4}>
          <Link
            href={`/${lang}/v2`}
            prefetch={false}
            onClick={() => trackLandingCtaClick('home_party3d_card')}
            className="flex flex-col gap-3 rounded-3xl border-[3px] border-black bg-neo-cyan p-4 text-start text-black"
          >
            <span className="grid grid-cols-4 gap-2" aria-hidden="true">
              {GAMES.map((g, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- four tiny pictures, already the right size
                <img key={g} src={`/v2/${g}.webp`} alt="" width={132} height={99} loading="lazy" decoding="async" className={`h-auto w-full rounded-xl border-[3px] border-black ${i % 2 ? 'rotate-2' : '-rotate-2'}`} />
              ))}
            </span>
            <span className="text-balance font-neo-display text-xl font-bold leading-tight">{t('homePlay.party3dTitle')} <span className="inline-block rounded-md bg-black px-2 align-middle text-sm text-neo-cyan">{t('homePlay.party3dBeta')}</span></span>
            <span className="text-sm font-medium leading-snug">{t('homePlay.party3dLine')}</span>
            <span className="flex h-12 items-center justify-center rounded-2xl border-[3px] border-black bg-neo-lime font-neo-display text-lg font-bold">{t('homePlay.party3dPlay')}</span>
          </Link>
        </PressSurface>
      ) : null}
    </div>
  );
}
