'use client';

import Link from 'next/link';
import { Play } from 'lucide-react';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { PopIn } from '@/components/motion/PopIn';
import { PressSurface } from '@/components/motion/PressSurface';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNetworkState } from '@/hooks/useNetworkState';
import { trackEntryChoice } from './EntryChoices';

/** Languages Blast 3D has words in. */
const SPEAKS = ['en', 'he'];

/** The featured game of the lobby: a 3D party room, already set to Blast Arena. */
export function Blast3dCard() {
  const { t, language } = useLanguage();
  const { online } = useNetworkState();
  const { isOnCrazyGamesPlatform } = useCrazyGames();
  if (!online || isOnCrazyGamesPlatform || !SPEAKS.includes(language)) return null;
  return (
    <PopIn index={3} delay={0.05}>
      <PressSurface asChild>
        <Link
          href={`/${language}/v2?game=blast`}
          prefetch={false}
          data-testid="entry-blast3d"
          onClick={() => trackEntryChoice('blast3d')}
          className="flex min-h-32 overflow-hidden rounded-neo-xl border-3 border-neo-black bg-[#3b1fb0] text-start text-neo-white focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cyan"
        >
          <span className="flex min-w-0 flex-1 flex-col items-start gap-1 p-3 tv:p-6">
            <span className="rounded-md border-2 border-neo-black bg-neo-lime px-2 text-xs tv:text-lg font-bold text-neo-black">{t('mpUi.entry.featured')}</span>
            <span className="text-balance font-neo-display text-xl sm:text-2xl tv:text-4xl font-bold leading-tight">{t('mpUi.entry.blast3d')}</span>
            <span className="text-xs sm:text-sm tv:text-xl font-bold leading-snug opacity-85">{t('mpUi.entry.blast3dSub')}</span>
            <span className="mt-auto inline-flex min-h-9 items-center gap-1.5 rounded-neo border-2 border-neo-black bg-neo-cream px-3 font-neo-display text-base tv:text-2xl font-bold text-neo-black">
              <Play aria-hidden="true" className="h-4 w-4 fill-current rtl:-scale-x-100" />
              {t('mpUi.entry.blast3dPlay')}
            </span>
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element -- small, and already the right size */}
          <img src={`/v2/blast-party-${language}.webp`} alt="" width={480} height={360} loading="lazy" decoding="async" className="w-[44%] shrink-0 border-s-3 border-neo-black object-cover" />
        </Link>
      </PressSurface>
    </PopIn>
  );
}
