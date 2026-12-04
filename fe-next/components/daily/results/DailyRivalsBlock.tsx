'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronsUp, Equal, Swords } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import Avatar from '@/components/Avatar';
import { cn } from '@/lib/utils';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { getWithAuth } from '@/utils/authFetch';
import { getGuestFingerprint } from '@/utils/dailyChallenge/guestPlayer';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';
import { getOrCreateStoredCustomAvatar } from '@/utils/profileStorage';
import { DAILY_MODES, dailyModeHref, pickUnplayedModes, playStateFromToday, type DailyModeId } from '@/lib/dailyModes';
import { rivalAction } from '@/lib/daily/rivalAction';
import { markDailyHandoff } from '@/components/daily/flow/dailyHandoff';
import type { DailyRivals } from '@/lib/daily/dailyRivals';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';

/** The result may still be landing when results mount; the board re-reads a missing caller after ~2s. */
const RETRY_MS = 2_500;
const MAX_TRIES = 3;
const CARD = 'w-full rounded-neo border-3 bg-neo-navy-light p-3 shadow-hard-sm';
/** The stand-in name guests submit with when they never picked one. */
const DEFAULT_GUEST_NAME = 'Guest Player';
const TOWER = DAILY_MODES.find((m) => m.id === 'word-tower')!;

interface RowPerson {
  rank: number;
  name: string;
  total: number;
  avatar: { userId: string; customAvatar: unknown };
}

function LadderRow({ who, me }: { who: RowPerson; me?: boolean }) {
  return (
    <div
      data-testid={me ? 'daily-rivals-you' : 'daily-rivals-rival'}
      className={cn(
        'flex items-center gap-2.5 rounded-xl border-3 border-neo-black px-2.5 py-1.5',
        me ? 'bg-neo-lime text-neo-black' : 'bg-neo-navy text-neo-white',
      )}
    >
      <span className={cn('w-6 shrink-0 text-center font-neo-display text-lg font-black tabular-nums', me ? 'text-neo-black' : 'text-neo-cyan')}>
        {who.rank}
      </span>
      <span className={cn('h-9 w-9 shrink-0 overflow-hidden rounded-full border-3 bg-neo-navy', me ? 'border-neo-black' : 'border-neo-cyan')}>
        <Avatar pixelSize={30} customAvatar={who.avatar.customAvatar as CustomAvatarConfig | null} userId={who.avatar.userId} />
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-black">{who.name}</span>
      <span className="shrink-0 font-neo-display text-base font-black tabular-nums">{who.total.toLocaleString()}</span>
    </div>
  );
}

/** Today's race against the closest rival, and the one move that can still pass them. */
export function DailyRivalsBlock({ justFinished }: { justFinished: DailyModeId }) {
  const { t, language } = useLanguage();
  const { user, profile } = useAuth();
  const played = useDailyPlayedStatus();
  const [guestAvatar] = useState(() => (user ? null : getOrCreateStoredCustomAvatar()));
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

  const shownName = (name: string) => (name === DEFAULT_GUEST_NAME ? t('daily.guestPlayer') : name);
  const passer = passedBy[0];
  const chasing = closest.above;
  const rank = t('daily.chaseRank', { rank: you.rank, total: board.total });

  const rival: RowPerson = {
    rank: closest.rank,
    name: shownName(closest.name),
    total: closest.total,
    avatar: { userId: closest.name, customAvatar: closest.customAvatar },
  };
  const me: RowPerson = {
    rank: you.rank,
    name: t('daily.rivalsYou'),
    total: you.total,
    avatar: { userId: user?.id ?? 'guest', customAvatar: profile?.avatar_config ?? guestAvatar },
  };

  const next = played.loading ? undefined : pickUnplayedModes(playStateFromToday(played.today), justFinished)[0] ?? null;
  const action = rivalAction({ chasing, gap: closest.gap, next });
  const actionMode = action?.kind === 'play' ? DAILY_MODES.find((m) => m.id === action.mode) : action?.kind === 'tower' ? TOWER : undefined;
  // On the tower's own results its "keep building" button is right there: a link back to the same page would do nothing.
  const linkMode = action?.kind === 'tower' && justFinished === 'word-tower' ? undefined : actionMode;
  let actionLabel: string | null = null;
  if (action && actionMode) {
    const game = t(actionMode.titleKey);
    if (action.kind === 'play') actionLabel = t('daily.rivalsPassIn', { game });
    else actionLabel = linkMode ? t('daily.rivalsTowerPass', { m: action.metres, game }) : t('daily.rivalsTowerHint', { m: action.metres });
  }

  const gapChip = closest.tied
    ? { text: t('daily.rivalsTiedShort'), Icon: Equal, tone: 'bg-neo-yellow text-neo-black' }
    : chasing
      ? { text: t('daily.rivalsToPass', { points: closest.gap.toLocaleString() }), Icon: ChevronsUp, tone: 'bg-neo-pink text-neo-white' }
      : { text: t('daily.rivalsLeadBy', { points: closest.gap.toLocaleString() }), Icon: ChevronsUp, tone: 'bg-neo-lime text-neo-black' };

  const top = chasing ? rival : me;
  const bottom = chasing ? me : rival;

  return (
    <section
      data-testid="daily-rivals"
      aria-label={t('daily.rivalsTitle')}
      className={cn(CARD, 'flex min-h-[118px] flex-col justify-center', passer ? 'border-neo-pink' : 'border-neo-black')}
    >
      <div className="mb-2 flex items-center gap-2">
        <p className="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-black text-neo-white">
          <Swords aria-hidden className={cn('h-4 w-4 shrink-0', passer ? 'text-neo-pink' : 'text-neo-cyan')} />
          <span className="line-clamp-2 break-words">{passer ? t('daily.rivalsPassedYou', { name: shownName(passer.name) }) : t('daily.rivalsRace')}</span>
        </p>
        <span className="shrink-0 rounded-full bg-neo-black px-2.5 py-0.5 text-xs font-black tabular-nums text-neo-cream">{rank}</span>
      </div>
      {passedBy.length > 1 && (
        <p className="-mt-1 mb-2 text-xs font-semibold text-neo-white/60">{t('daily.rivalsMorePassed', { n: passedBy.length - 1 })}</p>
      )}

      <LadderRow who={top} me={!chasing} />
      <div className="relative z-10 -my-1.5 flex justify-center">
        <span
          data-testid="daily-rivals-gap"
          className={cn('inline-flex items-center gap-1 rounded-full border-3 border-neo-black px-2.5 py-0.5 text-xs font-black tabular-nums shadow-hard-sm', gapChip.tone)}
        >
          <gapChip.Icon aria-hidden className="h-4 w-4" />
          {gapChip.text}
        </span>
      </div>
      <LadderRow who={bottom} me={chasing} />

      {actionLabel && linkMode ? (
        <Link
          href={dailyModeHref(linkMode, language)}
          data-testid="daily-rivals-beat"
          onClick={() => {
            markDailyHandoff(linkMode.id);
            trackGrowthEvent('cross_promo_click', {
              target: linkMode.id,
              source: `${justFinished}_results`,
              placement: action?.kind === 'tower' ? 'daily_rivals_tower' : 'daily_rivals_beat',
              language,
            });
          }}
          className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-neo border-3 border-neo-black bg-neo-yellow px-3 text-center font-neo-display text-base font-black text-neo-black shadow-hard-sm focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cream active:translate-y-0.5 active:shadow-none"
        >
          <span className="min-w-0 truncate">{actionLabel}</span>
          <ArrowRight aria-hidden className="h-5 w-5 shrink-0 rtl:-scale-x-100" />
        </Link>
      ) : actionLabel ? (
        <p data-testid="daily-rivals-hint" className="mt-2.5 text-center text-sm font-black text-neo-yellow">{actionLabel}</p>
      ) : !chasing ? (
        <p className="mt-2.5 text-center text-xs font-semibold text-neo-white/60">{t('daily.chaseLeadingCta')}</p>
      ) : null}
    </section>
  );
}

export default DailyRivalsBlock;
