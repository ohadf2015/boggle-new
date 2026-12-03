'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Swords } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import Avatar from '@/components/Avatar';
import { cn } from '@/lib/utils';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { getWithAuth } from '@/utils/authFetch';
import { getGuestFingerprint } from '@/utils/dailyChallenge/guestPlayer';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';
import { DAILY_MODES, dailyModeHref, pickUnplayedModes, playStateFromToday, type DailyModeId } from '@/lib/dailyModes';
import { markDailyHandoff } from '@/components/daily/flow/dailyHandoff';
import type { DailyRivalPerson, DailyRivals } from '@/lib/daily/dailyRivals';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';

/** The result may still be landing when results mount; the board re-reads a missing caller after ~2s. */
const RETRY_MS = 2_500;
const MAX_TRIES = 3;
const CARD = 'w-full rounded-neo border-3 bg-neo-navy-light px-3 py-2.5 shadow-hard-sm';

function Face({ who, ring }: { who: DailyRivalPerson; ring: string }) {
  return (
    <span className={cn('h-10 w-10 shrink-0 overflow-hidden rounded-full border-3 bg-neo-navy', ring)}>
      <Avatar size="sm" customAvatar={who.customAvatar as CustomAvatarConfig | null} userId={who.name} />
    </span>
  );
}

/** Who passed you today and who is next to beat, from the same combined board the hub shows. */
export function DailyRivalsBlock({ justFinished }: { justFinished: DailyModeId }) {
  const { t, language } = useLanguage();
  const played = useDailyPlayedStatus();
  const [board, setBoard] = useState<{ rivals: DailyRivals; total: number } | null>(null);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tries = 0;
    const load = async () => {
      try {
        const fp = await getGuestFingerprint().catch(() => '');
        const res = await getWithAuth(
          `/api/daily/leaderboard?date=${getDailyChallengeDate()}&lang=all&limit=1&rivals=1${fp ? `&fp=${encodeURIComponent(fp)}` : ''}`,
          { cache: 'no-store' },
        );
        const body = res.ok ? await res.json() : null;
        if (cancelled) return;
        if (body?.rivals?.you) setBoard({ rivals: body.rivals, total: body.total ?? 0 });
        else if (body?.rivals && ++tries < MAX_TRIES) {
          timer = setTimeout(load, RETRY_MS);
          return;
        }
      } catch {
        // A bonus card: no board, no card.
      }
      if (!cancelled) setPending(false);
    };
    void load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // Holds the card's height while it loads, so the next step below never jumps down.
  if (pending) return <div data-testid="daily-rivals-pending" aria-hidden className={cn(CARD, 'min-h-[118px] border-neo-black')} />;
  if (!board?.rivals.you) return null;
  const { you, closest, passedBy } = board.rivals;

  if (!closest) {
    return (
      <section data-testid="daily-rivals" aria-label={t('daily.rivalsTitle')} className={cn(CARD, 'border-neo-black')}>
        <p className="text-sm font-bold text-neo-white/80">{t('daily.rivalsAlone')}</p>
      </section>
    );
  }

  const passer = passedBy[0];
  const chasing = closest.above;
  const closestIsPasser = !!passer && passer.rank === closest.rank;
  const rank = t('daily.rivalsRank', { rank: you.rank, total: board.total });

  const closestLine = closest.tied
    ? t('daily.rivalsTied', { name: closest.name })
    : chasing
      ? t('daily.chaseChasing', { name: closest.name, points: closest.gap })
      : t('daily.chaseLeading', { name: closest.name, points: closest.gap });

  const next = played.loading ? undefined : pickUnplayedModes(playStateFromToday(played.today), justFinished)[0] ?? null;
  const nextMode = next ? DAILY_MODES.find((m) => m.id === next) : undefined;

  return (
    <section
      data-testid="daily-rivals"
      aria-label={t('daily.rivalsTitle')}
      className={cn(
        CARD,
        'flex min-h-[118px] flex-col justify-center gap-2',
        passer ? 'border-neo-pink' : 'border-neo-black',
      )}
    >
      {passer ? (
        <div className="flex items-center gap-3">
          <Face who={passer} ring="border-neo-pink" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-neo-display text-base font-black leading-tight text-neo-white">
              <Swords aria-hidden className="h-4 w-4 shrink-0 text-neo-pink" />
              <span className="line-clamp-2 break-words">{t('daily.rivalsPassedYou', { name: passer.name })}</span>
            </p>
            <p className="text-sm font-black tabular-nums text-neo-pink">
              {t('daily.rivalsPassedBy', { points: `\u2066+${passer.gap}\u2069` })}
              {passedBy.length > 1 && (
                <span className="ms-2 text-xs font-semibold text-neo-white/60">{t('daily.rivalsMorePassed', { n: passedBy.length - 1 })}</span>
              )}
            </p>
          </div>
        </div>
      ) : null}

      {!passer && (
        <div className="flex items-center gap-3">
          <Face who={closest} ring={chasing ? 'border-neo-cyan' : 'border-neo-lime'} />
          <p className="flex min-w-0 flex-1 items-center gap-1.5 font-neo-display text-sm font-black text-neo-white">
            {chasing
              ? <Swords aria-hidden className="h-4 w-4 shrink-0 text-neo-cyan" />
              : <Shield aria-hidden className="h-4 w-4 shrink-0 text-neo-lime" />}
            <span className="truncate">{closestLine}</span>
          </p>
        </div>
      )}

      <div className="flex items-center gap-2">
        {passer && !closestIsPasser
          ? <span className="min-w-0 truncate text-sm font-black text-neo-cyan">{closestLine}</span>
          : <span className="shrink-0 rounded-full border-2 border-neo-cream/40 px-2 py-0.5 text-xs font-black tabular-nums text-neo-cream">{rank}</span>}
        {chasing && nextMode ? (
          <Link
            href={dailyModeHref(nextMode, language)}
            data-testid="daily-rivals-beat"
            onClick={() => {
              markDailyHandoff(nextMode.id);
              trackGrowthEvent('cross_promo_click', { target: nextMode.id, source: `${justFinished}_results`, placement: 'daily_rivals_beat', language });
            }}
            className="ms-auto inline-flex min-h-11 items-center gap-1 rounded-neo border-2 border-neo-cream px-3 text-sm font-black text-neo-cream hover:bg-neo-cream/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan"
          >
            {t('daily.rivalsBeat', { name: closest.name })}
            <ArrowRight aria-hidden className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        ) : (
          <span className="ms-auto shrink-0 text-xs font-semibold text-neo-white/60">
            {chasing && next === null ? t('daily.rivalsTomorrow') : chasing ? null : t('daily.chaseLeadingCta')}
          </span>
        )}
      </div>
    </section>
  );
}

export default DailyRivalsBlock;
