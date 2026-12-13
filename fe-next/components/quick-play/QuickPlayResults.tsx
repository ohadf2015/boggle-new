'use client';

/**
 * Quick Play round results — the between-rounds screen.
 * Core stat is % of perfect (the board's ceiling), NOT placement: quick play
 * frames you vs the board, never vs a lobby of opponents (that's MP's turf).
 *
 * Above the fold is one calm moment: your avatar on turning light rays, three
 * stat cards that land and count in turn, coins flying into the wallet, and
 * one pinned next-round button. Standings, rank and words sit below.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { haptics } from '@/utils/haptics/HapticsManager';
import useReducedMotion from '@/hooks/useReducedMotion';
import { getOrCreateStoredCustomAvatar } from '@/utils/profileStorage';
import { holdQuickResultsCalm } from '@/lib/quickPlay/resultsCalm';
import { useHeroCheer } from '@/lib/quickPlay/useHeroCheer';
import { getGuestProgress, percentileFromBoard } from '@/lib/quickPlay/guestProgress';
import { nearMissFor } from '@/lib/quickPlay/nearMiss';
import posthog from '@/lib/analytics/lazyPosthog';
import type { WeeklyThemeId } from '@/shared/utils/weeklyTheme';
import BlastWalletHud from '@/components/blast/legacy/BlastWalletHud';
import { CoinArt } from '@/components/ui/CoinArt';
import { RewardLine } from '@/components/results/ResultsLines';
import { emitCoinEarned } from '@/utils/coinEarnedFx';
import RivalCompareCard from '@/components/daily/RivalCompareCard';
import { ChallengeFriendCta } from './ChallengeFriendCta';
import { ResultsAvatarStage } from '@/components/results/stage/ResultsAvatarStage';
import { QuickResultsStats } from './QuickResultsStats';
import { QuickResultsCtaBar } from './QuickResultsNextActions';
import { GameFeedback } from '@/components/feedback/GameFeedback';
import { QuickPlayRankCard } from './QuickPlayRankCard';
import { QuickRivalsPassed } from './QuickRivalsPassed';
import { ResultsSocialSlot } from '@/components/results/ResultsSocialSlot';
import { QuickWordsCollected, type CollectedWord } from './QuickWordsCollected';
import { QuickLeaderboardCard } from './QuickLeaderboardCard';
import { celebrationTier } from './celebrationTier';
import { QuickHeroRank } from './QuickHeroRank';
import { QuickRoundLuckStamp } from './QuickRoundLuckStamp';
import { QuickTodayPlan } from './QuickTodayPlan';
import { useTodayPlan } from './useTodayPlan';
import { quickRank } from './quickRank';
import { NODE_COLORS } from './modeColors';
import type { QuickGhostRival } from '@/lib/quickPlay/ghostRivals';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import type { QuickRoundResult, QuickSubmitOutcome } from './types';
import type { WheelSelection } from './wheelGeometry';

export interface QuickRival {
  name: string;
  emoji: string;
  /** Rival's number on the compared axis (round % for challenges, weekly points for ghost rivals) */
  theirValue: number;
  /** Your number on the SAME axis */
  myValue: number;
  type: 'challenge' | 'weekly';
  /** The challenge sender's real user id — powers the add-friend moment. */
  userId?: string;
  /** Seed for a real (custom or deterministic) avatar instead of a bare emoji */
  avatarUserId?: string;
  avatarConfig?: CustomAvatarConfig | null;
}

interface LeaderboardEntry {
  userId: string;
  name: string;
  bestScorePct: number;
  rank: number;
  customAvatar?: CustomAvatarConfig | null;
}

interface QuickPlayResultsProps {
  result: QuickRoundResult;
  outcome: QuickSubmitOutcome;
  rival: QuickRival | null;
  /** The ghosts this round actually raced, so the standings survive the buzzer. */
  rivals?: QuickGhostRival[];
  /** This round's words, flagged with which are new to this player. */
  collected?: CollectedWord[];
  /** Distinct words this player has collected, after this round. */
  collectionTotal?: number;
  /** Signed out: rewards are computed but held until there's an account. */
  isGuest?: boolean;
  /** Consecutive days played (guests included). 0/1 hides the badge. */
  dayStreak?: number;
  /** This device's best raw score on the mode before this round (0 = none). */
  prevBestScore?: number;
  /** Words in this round's par, for the "N words to par" line on a first round. */
  parWords?: number;
  /** Set when this was the weekly themed board. */
  theme?: WeeklyThemeId;
  /** Start that round now: a mode, or 'random' for a spin. */
  onNextRound: (mode?: WheelSelection) => void;
  onChallenge: () => Promise<unknown> | void;
  /** Leave the hub from the results screen; omitted = no exit button. */
  onExit?: () => void;
}

/** The idle/reaction mascot (GIF set) — used for the scoreless round. */
const InteractiveMascot = dynamic(() => import('@/components/ui/InteractiveMascot'), { ssr: false });

/** Below this many leaderboard rows a percentile is noise, not information. */
const MIN_BOARD_FOR_PERCENTILE = 5;
/** The signup sheet waits until the reveal has played out. */
const CALM_HOLD_MS = 6000;

/** Ms after mount when the coins leave the reward chip, once the last stat card has landed. */
export const COIN_LAUNCH_MS = 1100;
const FLYING_COINS = 8;

export function QuickPlayResults({
  result,
  outcome,
  rival,
  rivals = [],
  collected = [],
  collectionTotal = 0,
  isGuest = false,
  dayStreak = 0,
  prevBestScore = 0,
  parWords,
  theme,
  onNextRound,
  onChallenge,
  onExit,
}: QuickPlayResultsProps) {
  const { t, language } = useLanguage();
  const { user, profile } = useAuth();
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);
  const celebrated = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const coinChipRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const animate = !prefersReducedMotion;

  const [guestAvatar] = useState<CustomAvatarConfig | null>(() => (user ? null : getOrCreateStoredCustomAvatar()));
  const [walletTo] = useState(() =>
    isGuest ? getGuestProgress().coinsPending : (profile?.total_coins ?? 0) + outcome.coins
  );
  const walletFrom = Math.max(0, walletTo - outcome.coins);
  const [walletCoins, setWalletCoins] = useState(walletFrom);

  // This screen replaces the game board with no navigation, so keyboard
  // focus needs to move here explicitly instead of being stranded on a
  // now-unmounted in-game control.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    if (walletTo <= walletFrom) return;
    const launch = setTimeout(() => {
      const chip = coinChipRef.current?.getBoundingClientRect();
      const source = chip ? { x: chip.left + chip.width / 2, y: chip.top + chip.height / 2 } : undefined;
      emitCoinEarned(walletTo - walletFrom, source, { inline: true, coins: FLYING_COINS });
      setWalletCoins(walletTo);
    }, COIN_LAUNCH_MS);
    return () => clearTimeout(launch);
  }, [walletFrom, walletTo]);

  useEffect(() => holdQuickResultsCalm(CALM_HOLD_MS), []);

  useEffect(() => {
    document.body.classList.add('quick-results-open');
    return () => document.body.classList.remove('quick-results-open');
  }, []);

  // history[0] is this round (inserted before fetch); compare vs the rest
  const priorAvg = useMemo(() => {
    const prior = outcome.history.slice(1);
    if (prior.length === 0) return null;
    return prior.reduce((a, b) => a + b, 0) / prior.length;
  }, [outcome.history]);
  const improvementPct = priorAvg === null ? null : Math.round(result.scorePct - priorAvg);
  const isPersonalBest = useMemo(
    () => outcome.history.slice(1).every((h) => result.scorePct > h) && outcome.history.length > 1,
    [outcome.history, result.scorePct]
  );
  const beatRival = rival !== null && rival.myValue > rival.theirValue;
  // Near-miss tension, suppressed once the bigger badges cover the moment.
  const isNearMiss = result.scorePct >= 85 && result.scorePct < 100 && !isPersonalBest;
  // One honest "almost" line from real numbers: your best on this mode, else par.
  const nearMiss = nearMissFor({
    score: result.score,
    prevBest: prevBestScore,
    wordsFound: result.wordsFound,
    parWords: parWords ?? result.totalWords,
  });
  const bestMargin = isPersonalBest && nearMiss?.kind === 'newBestBy' ? nearMiss.points : null;
  const nearMissTracked = useRef(false);
  useEffect(() => {
    if (!nearMiss || nearMissTracked.current) return;
    nearMissTracked.current = true;
    posthog.capture('near_miss_shown', { mode: result.mode, kind: nearMiss.kind, ...('points' in nearMiss ? { points: nearMiss.points } : { words: nearMiss.words }) });
  }, [nearMiss, result.mode]);
  const rankNow = quickRank(outcome.totalPoints);
  const rankBefore = quickRank(Math.max(0, outcome.totalPoints - result.scorePct));
  const rankedUp = rankNow.key !== rankBefore.key && outcome.totalPoints > 0;
  // A percentile on a three-row board reads "better than 100%" for a mediocre
  // round, so it waits for enough rows and caps at 99.
  const boardPercentile =
    board.length >= MIN_BOARD_FOR_PERCENTILE ? Math.min(99, percentileFromBoard(result.scorePct, board)) : null;
  const percentileToday = outcome.percentileToday > 0 ? outcome.percentileToday : boardPercentile ?? 0;
  const showPercentile = outcome.percentileToday > 0 || boardPercentile !== null;

  const celebrateTier = celebrationTier({
    scorePct: result.scorePct,
    isPersonalBest,
    beatRival,
    percentileToday: outcome.percentileToday,
  });
  const heroMood = useHeroCheer(result.wordsFound > 0, animate);
  const hopping = animate && heroMood === 'win';
  const confettiCount = result.wordsFound === 0 ? 0 : rankedUp || celebrateTier >= 2 ? 16 : 10;

  useEffect(() => {
    if (celebrated.current) return;
    celebrated.current = true;
    if (celebrateTier >= 2 || rankedUp) haptics.success();
  }, [celebrateTier, rankedUp]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/quick-play/leaderboard?range=today&lang=${language}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.entries) setBoard(d.entries);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [language]);

  const today = useTodayPlan(language, result.mode);
  const showPlan = today.daily !== undefined;

  const modeColor = NODE_COLORS[result.mode];
  const wordList: CollectedWord[] =
    collected.length > 0 ? collected : (result.words ?? []).map((w) => ({ word: w.word, score: w.score, isNew: false }));
  const myName = profile?.username || t('common.you', 'You');
  const badge = 'animate-neo-pop rounded-xl border-[3px] border-black px-3 py-1 font-neo-display text-xs font-bold tracking-wide text-black shadow-hard';

  return (
    <div className="relative flex max-h-[100dvh] min-h-0 flex-1 flex-col overflow-hidden bg-neo-navy" data-testid="quick-play-results">
      <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain" data-testid="quick-results-scroll">
        <div className="flex min-h-[calc(100dvh-var(--bottom-nav-height,0px)-var(--admob-banner-height,0px)-11rem)] flex-col" data-testid="quick-results-stage">
          <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 pt-3">
            {onExit ? (
              <button
                type="button"
                data-testid="quick-results-exit"
                onClick={onExit}
                aria-label={t('common.back')}
                className="flex h-11 w-11 items-center justify-center rounded-full text-neo-white/70 active:scale-95"
              >
                <X className="h-6 w-6" strokeWidth={2.75} aria-hidden="true" />
              </button>
            ) : (
              <span className="w-11" aria-hidden="true" />
            )}
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                data-testid="quick-mode-chip"
                className={`rounded-xl border-[3px] border-black px-3 py-1 font-neo-display text-xs font-bold tracking-widest text-black shadow-hard ${modeColor.bg}`}
              >
                {t(`quickPlay.solo.mode.${result.mode}`)}
              </span>
              {dayStreak > 1 && (
                <span
                  className="rounded-xl border-[3px] border-black bg-neo-orange px-2 py-1 font-neo-display text-xs font-bold text-black shadow-hard"
                  data-testid="quick-day-streak"
                >
                  {t('quickPlay.solo.dayStreak', '{days}-day streak', { days: String(dayStreak) })}
                </span>
              )}
            </div>
            <div data-testid="quick-wallet" data-from={walletFrom} data-to={walletTo} className="[&_[data-strip]]:font-bold">
              <BlastWalletHud coins={walletCoins} />
            </div>
          </header>

          <section
            className="relative mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 px-4 pb-6 lg:max-w-3xl lg:gap-5"
            data-testid="quick-hero-card"
          >
            <ResultsAvatarStage
              avatar={{ userId: user?.id ?? 'guest', customAvatar: profile?.avatar_config ?? guestAvatar }}
              mood={heroMood}
              accentHex={modeColor.hex}
              animate={animate}
              cheering={result.wordsFound > 0}
              confettiCount={confettiCount}
              hopping={hopping}
              compact={showPlan}
            />

            <div className="relative z-10 flex flex-col items-center gap-1 text-center">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className={`font-neo-display ${showPlan ? 'text-[26px]' : 'text-[32px]'} font-bold leading-tight text-neo-yellow outline-none! [text-shadow:0_3px_0_#000] lg:text-5xl`}
              >
                {t('quickPlay.solo.roundComplete')}
              </h1>
            </div>

            {(isPersonalBest || rankedUp || isNearMiss) && (
              <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
                {isPersonalBest && (
                  <span className={`${badge} -rotate-2 bg-neo-yellow`} data-testid="quick-new-best">
                    ★ {bestMargin !== null
                      ? t('quickLoop.nearMiss.newBestBy', { points: String(bestMargin) })
                      : t('quickPlay.solo.newBest')}
                  </span>
                )}
                {rankedUp && (
                  <span className={`${badge} rotate-1 bg-neo-pink`} data-testid="quick-rank-up">
                    {t('quickPlay.solo.rankUp', { rank: t(`quickPlay.solo.rank.${rankNow.key}`) })}
                  </span>
                )}
                {isNearMiss && (
                  <span className={`${badge} bg-neo-orange`} data-testid="quick-near-miss">
                    {t('quickPlay.solo.nearMiss', { pct: String(100 - result.scorePct) })}
                  </span>
                )}
              </div>
            )}

            {theme && (
              <span
                className="rounded-xl border-[3px] border-black bg-neo-cyan px-3 py-1 font-neo-display text-xs font-bold text-black shadow-hard"
                data-testid="quick-weekly-theme"
              >
                {t('quickLoop.weekly.chip', { theme: t(`quickLoop.weekly.theme.${theme}`) })}
              </span>
            )}

            <QuickResultsStats
              score={result.score}
              scorePct={result.scorePct}
              wordsFound={result.wordsFound}
              animate={animate}
              modeBand={modeColor.bg}
              modeInk={modeColor.text}
            />

            {nearMiss && bestMargin === null && (
              <p
                className="rounded-full border-2 border-neo-yellow px-3 py-1 text-center text-sm font-bold text-neo-yellow"
                data-testid="quick-near-miss-line"
                data-kind={nearMiss.kind}
              >
                {nearMiss.kind === 'pointsToBeatBest'
                  ? t('quickLoop.nearMiss.toBeatBest', { points: String(nearMiss.points) })
                  : nearMiss.kind === 'newBestBy'
                    ? t('quickLoop.nearMiss.newBestBy', { points: String(nearMiss.points) })
                    : t('quickLoop.nearMiss.wordsToPar', { words: String(nearMiss.words) })}
              </p>
            )}

            {result.mode === 'word-hunt' && result.targetWord && (
              <p className={`text-sm font-bold ${result.targetWordFound ? 'text-neo-lime' : 'text-neo-white/75'}`}>
                {t(result.targetWordFound ? 'quickPlay.solo.targetWordFound' : 'quickPlay.solo.targetWordMissed', {
                  word: result.targetWord.toUpperCase(),
                })}
              </p>
            )}

            {showPlan ? (
              <QuickTodayPlan plan={today.plan} streak={today.streak} />
            ) : (
              <QuickHeroRank totalPoints={outcome.totalPoints} animate={animate} />
            )}

            {outcome.luck && <QuickRoundLuckStamp luck={outcome.luck} mode={result.mode} signedIn={!isGuest} t={t} />}
            <RewardLine
              coins={outcome.coins}
              xp={outcome.xp}
              mode={`quick-${result.mode}`}
              t={t}
              className="rounded-full border-[3px] border-black bg-neo-navy-elevated px-3 py-1 text-sm text-neo-yellow shadow-hard"
              leading={<span ref={coinChipRef} className="block"><CoinArt size={20} /></span>}
            />
            {isGuest && (
              <p className="text-center text-[11px] text-neo-white/55" data-testid="quick-rewards-pending">
                {t('quickPlay.solo.rewardsPending', 'Sign in to start banking coins and XP')}
              </p>
            )}
          </section>
        </div>

        <section
          className="mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)] gap-3 px-4 pb-4 lg:grid-cols-2 lg:items-start"
          data-testid="quick-results-details"
        >
          <div className="flex flex-col gap-3">
            <GameFeedback surface="quick_play" eligible gameMode={result.mode} language={language} throttleKey={result.seed} />
            <ResultsSocialSlot
              mode="quickPlay"
              score={result.score}
              previousBest={prevBestScore}
              rivalScore={result.scorePct}
              subMode={result.mode}
              xp={user && outcome.newTotalXp == null ? null : { gained: outcome.xp, total: outcome.newTotalXp }}
            />
            <QuickPlayRankCard totalPoints={outcome.totalPoints} percentileToday={percentileToday} scorePct={result.scorePct} />
            {(showPercentile || (improvementPct !== null && improvementPct !== 0)) && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold" data-testid="quick-compare-row">
                {showPercentile && (
                  <span className="text-neo-cream">{t('quickPlay.solo.betterThan', { pct: String(percentileToday) })}</span>
                )}
                {improvementPct !== null && improvementPct !== 0 && (
                  <span
                    className={`rounded-full border-2 px-2.5 py-1 ${
                      improvementPct > 0 ? 'border-neo-lime text-neo-lime' : 'border-neo-white/30 text-neo-white/70'
                    }`}
                  >
                    {improvementPct > 0 ? '▲' : '▼'} {t('quickPlay.solo.vsAverage', { pct: String(Math.abs(improvementPct)) })}
                  </span>
                )}
              </div>
            )}
            <QuickRivalsPassed
              rivals={rivals}
              myScorePct={result.scorePct}
              myName={myName}
              myUserId={user?.id}
              myAvatar={profile?.avatar_config ?? guestAvatar}
            />
            {rival && (rival.avatarUserId || (rival.type === 'challenge' && rival.name !== '')) && (
              <RivalCompareCard
                // Weekly rival numbers are this week's rank points (sum of round %),
                // not this round's score — say so, or "you 2, Joker 0" reads as a bug.
                header={
                  rival.type === 'weekly'
                    ? t('quickPlay.solo.weeklyRival', 'Weekly rival · rank points this week')
                    : undefined
                }
                rivalName={rival.name}
                rivalEmoji={rival.emoji}
                rivalScore={rival.theirValue}
                myScore={rival.myValue}
                rivalAvatar={rival.avatarUserId ? { userId: rival.avatarUserId, customAvatar: rival.avatarConfig ?? undefined } : undefined}
                myAvatar={user?.id ? { userId: user.id, customAvatar: profile?.avatar_config ?? undefined } : undefined}
                t={t}
              />
            )}
            {/* The viral loop's missing half: the challenge delivered the fun,
                now one tap keeps the rivalry alive. Never gates the result. */}
            {rival?.type === 'challenge' && rival.userId && (
              <ChallengeFriendCta userId={rival.userId} name={rival.name} />
            )}
          </div>
          <div className="flex flex-col gap-3">
            {wordList.length > 0 ? (
              <QuickWordsCollected words={wordList} collectionTotal={Math.max(collectionTotal, wordList.length)} />
            ) : result.wordsFound === 0 && (
              <div
                className="flex items-center gap-3 rounded-2xl border-[3px] border-black bg-neo-navy-elevated p-3 shadow-hard"
                data-testid="quick-no-words"
              >
                <InteractiveMascot variant="encouraging" sizeClassName="w-16 h-16 shrink-0" animated={false} />
                <p className="font-neo-display text-sm text-neo-cream">
                  {t('quickPlay.solo.noWords', 'No words this time — the next board is 60 seconds away.')}
                </p>
              </div>
            )}
            <QuickLeaderboardCard entries={board} />
          </div>
        </section>

        {/* Reserves room for the push-notification prompt anchored at
            bottom-[calc(5rem+var(--admob-banner-height,0px))]. */}
        <div
          className="h-[calc(5rem+var(--admob-banner-height,0px)+1.5rem)]"
          data-testid="quick-results-bottom-spacer"
          aria-hidden="true"
        />
      </div>

      <QuickResultsCtaBar
        currentMode={result.mode}
        onNextRound={onNextRound}
        onChallenge={onChallenge}
        shine={animate}
        isGuest={isGuest}
        daily={today.daily}
      />
    </div>
  );
}
