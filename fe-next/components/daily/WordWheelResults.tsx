'use client';

import React, { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { Sparkles, Gem } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { cn } from '@/lib/utils';
import { SPRING_PRESETS } from '@/lib/animation/presets';
import { scoreWord } from '@/utils/dailyChallenge/wordWheelScoring';
import { selectRareFindCelebration, type RareFind } from '@/lib/wordWheel/wordRarity';
import { applyHebrewFinalLetters } from '@/shared/utils/wordNormalization';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { usePracticeFlag } from '@/hooks/usePracticeFlag';
import PracticeChainCta from '@/components/practice/PracticeChainCta';
import DailyInsightStack from './DailyInsightStack';
import { DailyResultsHero } from './results/DailyResultsHero';
import WheelRankMeter from './wheel/WheelRankMeter';
import WheelShareRow from './wheel/WheelShareRow';
import { reportGoldenWordFound, useWheelGoldenWord } from './wheel/useWheelGoldenWord';
import { WHEEL_RANKS, rankProgress, wheelRankLadder } from '@/lib/wordWheel/rankLadder';
import TabbedDailyLeaderboard from './TabbedDailyLeaderboard';
import { useIsGuest } from '@/hooks/useIsGuest';
import { NextQuestCta } from './results/NextQuestCta';
import { GuestNameEditor } from './results/GuestNameEditor';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';
import { getGuestDailyPlayer } from '@/utils/dailyChallenge/guestPlayer';
import type { Language } from '@/types';
import type { WordWheelGameResult } from './WordWheelGame';
import WheelScoreBreakdown from './wheel/WheelScoreBreakdown';
import { reachesWizardRank } from './wheel/wheelWizard';
import { DailyRevealProvider } from './results/reveal/DailyRevealContext';
import { DailyScoreboard, type ScoreboardFold } from './results/DailyScoreboard';
import { DailyRivalsBlock } from './results/DailyRivalsBlock';
import { DailyResultsHook } from './results/DailyResultsHook';


interface WordWheelResultsProps {
  result: WordWheelGameResult;
  puzzleNumber: number;
  puzzleDate: string;
  language: Language;
  currentPlayerId?: string | null;
  currentGuestFingerprint?: string | null;
  /**
   * Bumped by the parent once the submit POST lands. Used as the leaderboard's
   * `key` so it remounts and refetches — the first mount races the write and
   * would otherwise show a board without this player.
   */
  leaderboardKey?: number;
  /** Whether the viewer is signed in. */
  isAuthenticated?: boolean;
  /** True when this is the terminal 'already-played' view (returning player) — enables the practice CTA. */
  alreadyPlayed?: boolean;
  /** Practice only: starts a fresh practice wheel (new random puzzle). When
   *  absent the button is hidden — old callers stay valid. */
  onPracticeAgain?: () => void;
}

const WordWheelResults: React.FC<WordWheelResultsProps> = ({
  result, puzzleNumber, puzzleDate, language: gameLang,
  currentPlayerId, currentGuestFingerprint, leaderboardKey = 0,
  isAuthenticated = false, alreadyPlayed = false, onPracticeAgain,
}) => {
  const { t, language } = useLanguage();
  const { submitLeaderboardScore } = useCrazyGames();
  const { playSound } = useSoundEffects();
  const isPractice = usePracticeFlag();
  const isExceptional = reachesWizardRank(result.score, puzzleDate, gameLang);
  const ladder = wheelRankLadder({ puzzleDate, language: gameLang });
  const celebrate = !alreadyPlayed;
  const formatWord = (w: string) => (gameLang === 'he' ? applyHebrewFinalLetters(w) : w);
  const longest = result.wordsFound.reduce((best, w) => (w.length > best.length ? w : best), '');
  const [rareFind, setRareFind] = useState<RareFind | null>(null);
  const isGoldenWord = useWheelGoldenWord(puzzleDate, gameLang, !isPractice);
  const goldenWord = result.wordsFound.find(isGoldenWord) ?? null;
  const goldenWordFound = goldenWord !== null;
  useEffect(() => {
    if (goldenWordFound) reportGoldenWordFound(puzzleDate, gameLang, 'results');
  }, [goldenWordFound, puzzleDate, gameLang]);
  // Live rank + field size for today, reported up by the leaderboard below.
  // Feeds the rank-aware guest signup hook ("you're #1 today"). The same board
  // already lists this player (by id or guest fingerprint), so this is just
  // surfacing the position they can see right beneath the CTA.
  const [currentRank, setCurrentRank] = useState<number | null>(null);
  const [totalPlayers, setTotalPlayers] = useState(0);

  // Resolution-aware: gating on the `isAuthenticated` prop alone would flash the
  // stripped layout at a logged-in player on first paint (rules/60 Class 1).
  const isGuest = useIsGuest(isAuthenticated);
  const [guestName, setGuestName] = useState<string | null>(null);
  const [renameCount, setRenameCount] = useState(0);
  useEffect(() => {
    if (isGuest) void getGuestDailyPlayer().then(p => setGuestName(p.displayName));
  }, [isGuest]);

  // Funnel anchor: fire once on mount so PostHog can measure results-page drop-off
  useEffect(() => {
    trackGrowthEvent('results_viewed', { mode: 'word-wheel', score: result.score });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Rarest-find celebration: pull the day's distinct-player count per word and
  // surface the player's rarest find ("only you found X — so far" / "rare find").
  // Skipped in practice (no shared field to compare against). Best-effort: any
  // fetch/parse failure simply yields no card.
  useEffect(() => {
    if (isPractice || result.wordsFound.length === 0) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/daily-challenge/word-wheel/word-rarity/${puzzleDate}/${gameLang}`);
        if (!res.ok) return;
        const json = await res.json();
        const counts = (json?.counts ?? {}) as Record<string, number>;
        const find = selectRareFindCelebration(result.wordsFound, counts);
        if (!cancelled && find) setRareFind(find);
      } catch { /* rarity is best-effort */ }
    })();
    return () => { cancelled = true; };
  }, [isPractice, result.wordsFound, puzzleDate, gameLang]);

  // Submit completion score to CrazyGames leaderboard (no-op off-platform).
  // Drives CG retention metrics by tying daily-challenge engagement to the
  // platform leaderboard the player can return to.
  useEffect(() => {
    if (result.score > 0) {
      submitLeaderboardScore(result.score);
    }
  }, [result.score, submitLeaderboardScore]);

  // Layered celebration for exceptional runs — partyTada lands ~700ms after
  // the existing victoryFanfare from WordWheelGame so they sequence, not stack.
  // crownVictory follows another ~500ms later to cap the moment.
  useEffect(() => {
    if (!isExceptional || isPractice) return;
    const t1 = setTimeout(() => playSound('partyTada', { volume: 0.7, requiresGameActive: false }), 700);
    const t2 = setTimeout(() => playSound('crownVictory', { volume: 0.6, requiresGameActive: false }), 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isExceptional, isPractice, playSound]);

  const shareRef = useRef<HTMLDivElement>(null);
  const hasShare = result.wordsFound.length > 0;

  const hero = (
    <DailyResultsHero
      mode="word-wheel"
      outcome={result.wordsFound.length > 0 ? 'win' : 'done'}
      headline={t(`wordWheel.rank.${WHEEL_RANKS[rankProgress(result.score, ladder).index]}`)}
      eyebrow={`#${puzzleNumber}`}
      score={result.score}
      rank={isPractice ? null : { position: currentRank, total: totalPlayers }}
      stats={[
        { value: result.wordsFound.length, label: t('wordWheel.results.wordsFound') },
        { value: longest ? formatWord(longest) : '-', label: t('wordWheel.strip.longest') },
      ]}
      meter={<WheelRankMeter t={t} score={result.score} animate={celebrate} puzzleDate={puzzleDate} language={gameLang} />}
      celebrate={celebrate}
      className="z-10"
    >
      {goldenWordFound && (
        <p data-testid="wheel-golden-line" className="mb-2 text-center font-neo-display font-black text-sm text-neo-yellow">{t('wordWheel.golden.found')}</p>
      )}
      {hasShare && (
        <div ref={shareRef}>
          <WheelShareRow
            t={t}
            score={result.score}
            wordsFound={result.wordsFound}
            puzzleNumber={puzzleNumber}
            goldenWord={goldenWord}
            onShareClick={(method) => trackGrowthEvent('cross_promo_click', {
              target: 'share',
              source: 'word_wheel_results',
              placement: 'results_hero',
              method,
              language,
            })}
          />
        </div>
      )}
    </DailyResultsHero>
  );

  const primary = isPractice ? (
    onPracticeAgain ? (
      <button
        type="button"
        data-testid="wheel-practice-again"
        onClick={onPracticeAgain}
        className="w-full py-3 rounded-neo border-3 border-neo-black bg-neo-purple text-neo-white font-neo-display font-black text-base shadow-hard active:shadow-hard-pressed active:translate-x-[1px] active:translate-y-[1px]"
      >
        {t('wordWheel.practice.again')}
      </button>
    ) : <PracticeChainCta currentMode="wheelRush" />
  ) : (
    <NextQuestCta
      justFinished="word-wheel"
      currentLanguage={language}
      source={isGuest ? 'word_wheel_results_guest' : 'word_wheel_results'}
      // The share button lives in the hero's row; the all-clear slab presses it.
      onAllClearShare={hasShare ? () => shareRef.current?.querySelector('button')?.click() : undefined}
    />
  );

  const highlights = (isExceptional || rareFind) && (
    <div data-testid="results-highlights" className="flex flex-wrap items-center justify-center gap-2">
      {isExceptional && (
        <m.span
          data-testid="word-wheel-perfect-banner"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-neo-black bg-neo-lime text-neo-black font-neo-display font-black text-xs uppercase tracking-wider shadow-hard-sm"
          initial={celebrate ? { scale: 0 } : false}
          animate={{ scale: 1 }}
          transition={{ ...SPRING_PRESETS.bouncy, delay: 1.0 }}
        >
          <Sparkles className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden />
          {t('wordWheel.results.perfectBanner', 'Word Wizard!')}
        </m.span>
      )}
      {rareFind && (
        <m.span
          data-testid="word-wheel-rare-find"
          data-exclusive={rareFind.isExclusive ? 'true' : 'false'}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-neo-black text-xs font-black shadow-hard-sm',
            rareFind.isExclusive ? 'bg-neo-yellow text-neo-black' : 'bg-neo-purple text-neo-white',
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...SPRING_PRESETS.bouncy, delay: 1.1 }}
        >
          <Gem className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden />
          <span className="uppercase tracking-wide">
            {rareFind.isExclusive
              ? t('wordWheel.results.onlyYouFound', 'Only you found this — so far!')
              : t('wordWheel.results.rareFind', { count: rareFind.playerCount })}
          </span>
          <span dir="auto" className="font-neo-display tracking-widest">{formatWord(rareFind.word)}</span>
        </m.span>
      )}
    </div>
  );

  const hook = isPractice ? (
    <div className="flex flex-col gap-3">
      {highlights}
      {onPracticeAgain && <PracticeChainCta currentMode="wheelRush" />}
    </div>
  ) : (
    <DailyResultsHook mode="word-wheel" score={result.score}>
      {highlights}
    </DailyResultsHook>
  );

  // Hidden in practice: no score is persisted there.
  const board = !isPractice && (
    <>
      {isGuest && guestName && (
        <GuestNameEditor
          name={guestName}
          guestFingerprint={currentGuestFingerprint ?? null}
          rank={currentRank}
          totalPlayers={totalPlayers}
          onRenamed={(name) => {
            setGuestName(name);
            setRenameCount(c => c + 1);
          }}
          t={t}
        />
      )}
      <TabbedDailyLeaderboard
        key={`${leaderboardKey}-${renameCount}`}
        puzzleDate={puzzleDate}
        language={gameLang}
        currentPlayerId={currentPlayerId}
        currentGuestFingerprint={currentGuestFingerprint}
        scope="word-wheel"
        defaultTab="today"
        t={t}
        maxVisible={5}
        compact
        myWheelWordsFound={result.wordsFound}
        onCurrentUserRankChange={setCurrentRank}
        onParticipantCountChange={setTotalPlayers}
      />
      {result.wordsFound.length > 0 && (
        <p className="mt-2 text-xs text-neo-white/70 text-center font-medium">
          {t('wordWheel.results.tapPlayerHint', 'Tap a player to see what you missed')}
        </p>
      )}
    </>
  );

  const folds: ScoreboardFold[] = [
    {
      id: 'words',
      title: t('wordWheel.foundWords'),
      summary: String(result.wordsFound.length),
      body: result.wordsFound.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {result.wordsFound.map((word) => (
            <span
              key={word}
              className="px-2 py-0.5 rounded-neo border-2 border-neo-black bg-neo-navy text-neo-white text-xs font-semibold shadow-hard-xs"
            >
              {formatWord(word)}{' '}
              <span className="text-neo-lime">+{scoreWord(word)}</span>
            </span>
          ))}
        </div>
      ),
    },
    {
      id: 'breakdown',
      title: t('daily.results.scoreBreakdown', 'Score breakdown'),
      body: result.breakdown && <WheelScoreBreakdown t={t} breakdown={result.breakdown} coins={isAuthenticated ? result.coins ?? 0 : 0} />,
    },
    {
      id: 'insights',
      title: t('daily.results.fullRecap', 'Full recap'),
      body: !isPractice && !isGuest && <DailyInsightStack mode="word_wheel" date={puzzleDate} />,
    },
  ];

  /* No `overflow-hidden` on any wrapper: an overflow-hidden ancestor becomes the
     scrollport for `position: sticky` and would silently pin the CTA to nothing. */
  return (
    <DailyRevealProvider celebrate={celebrate}>
      <DailyScoreboard className="relative flex-[1_0_auto] py-4" hero={hero} rivals={isPractice ? undefined : <DailyRivalsBlock justFinished="word-wheel" />} primary={primary} guestAsk={isPractice ? undefined : { counted: result.wordsFound.length > 0 && puzzleDate === getDailyChallengeDate() }} hook={hook} board={board} folds={folds} />
    </DailyRevealProvider>
  );
};

export default WordWheelResults;
