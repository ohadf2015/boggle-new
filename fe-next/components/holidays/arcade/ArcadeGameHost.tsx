'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/contexts/LanguageContext';
import type { HolidayKey } from '@/lib/holidays/calendar';
import type { ArcadeGameId } from '@/lib/holidays/arcade/games';
import { readBest, recordBest, type BestResult } from '@/lib/holidays/arcade/best';
import { nextGoal, recordStars, starsFor } from '@/lib/holidays/arcade/stars';
import { useExperiment } from '@/hooks/useExperiment';
import { trackAgain, trackRoundBegun, trackRoundEnded, type ArcadeArms } from './arcadeTelemetry';
import type { StarGoalView } from './ArcadeStarGoal';
import ArcadeResults from './ArcadeResults';
import ArcadeShell from './ArcadeShell';
import { useArcadeRound, type RoundEnd } from './useArcadeRound';
import type { FamilyGameProps } from './family/FamilyGame';
import { GAME_LOADERS } from './gameLoaders';

const ArcadeBoardSheet = dynamic(() => import('./board/ArcadeBoardSheet'), { ssr: false });

const loading = () => <div className="h-96 animate-pulse rounded-2xl bg-neo-navy-light/60" />;

const GAMES: Record<ArcadeGameId, ComponentType<FamilyGameProps>> = {
  latke: dynamic(GAME_LOADERS.latke, { ssr: false, loading }),
  spin: dynamic(GAME_LOADERS.spin, { ssr: false, loading }),
  catch: dynamic(GAME_LOADERS.catch, { ssr: false, loading }),
  presents: dynamic(GAME_LOADERS.presents, { ssr: false, loading }),
  splat: dynamic(GAME_LOADERS.splat, { ssr: false, loading }),
  dash: dynamic(GAME_LOADERS.dash, { ssr: false, loading }),
};

interface Props {
  holiday: HolidayKey;
  game: ArcadeGameId;
  onExit: () => void;
  /** Switches the arcade to another game, from the leaderboard's Play button. */
  onPick?: (game: ArcadeGameId) => void;
}

export default function ArcadeGameHost({ holiday, game, onExit, onPick }: Props) {
  const { t } = useLanguage();
  const [score, setScore] = useState(0);
  const { state, start, finish, record } = useArcadeRound(game, score);
  const [roster, setRoster] = useState<string[] | null>(null);
  const [best, setBest] = useState<BestResult | null>(null);
  const [goal, setGoal] = useState<StarGoalView | null>(null);
  const firstMove = useExperiment('exp-arcade-first-move-v1');
  const starGoals = useExperiment('exp-arcade-star-goals-v1');
  const arms = useMemo<ArcadeArms>(() => ({ first_move: firstMove.variant, star_goals: starGoals.variant }), [firstMove.variant, starGoals.variant]);
  const starsOn = starGoals.variant === 'stars';
  const { trackExposure: exposeFirstMove } = firstMove;
  const { trackExposure: exposeStars } = starGoals;
  useEffect(() => {
    exposeFirstMove();
    exposeStars();
  }, [exposeFirstMove, exposeStars]);

  const startedAt = useRef(0);
  const lastStars = useRef<number | null>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, [state.key]);
  // Read once per round: the pill chases the best from before this round.
  const chase = useMemo(() => (starsOn && state.key > 0 ? readBest(game) : 0), [starsOn, game, state.key]);

  const onFirstMove = useCallback(
    (turn: number) => {
      if (turn !== 0) return;
      trackRoundBegun(game, { ...arms, players: roster?.length ?? 1, seconds_to_move: Math.round((Date.now() - startedAt.current) / 1000) });
    },
    [game, arms, roster],
  );
  const [board, setBoard] = useState<ArcadeGameId | null>(null);

  const counted = useRef(-1);
  const countEnd = useCallback(
    (e: RoundEnd, stars: number | null) => {
      if (counted.current === state.key) return;
      counted.current = state.key;
      trackRoundEnded(game, {
        ...arms,
        players: e.players ?? 1,
        score: e.score,
        stat: e.stat ?? null,
        stars,
        moved: e.moved !== false,
        won: e.won === true,
        seconds: Math.round((Date.now() - startedAt.current) / 1000),
      });
    },
    [game, arms, state.key],
  );

  const end = useCallback(
    (e: RoundEnd) => {
      const solo = (e.players ?? 1) <= 1;
      if (!solo) {
        const prior = readBest(game);
        setBest({ best: prior, previous: prior, verdict: null });
      } else setBest(recordBest(game, e.score));
      const stars = solo && e.stat !== undefined ? starsFor(game, e.stat) : null;
      lastStars.current = stars;
      setGoal(starsOn && stars !== null && e.stat !== undefined ? { game, stars, stat: e.stat, next: nextGoal(game, e.stat), bestStars: recordStars(game, stars) } : null);
      countEnd(e, stars);
      finish(e);
    },
    [game, finish, starsOn, countEnd],
  );

  const matchOver = useCallback(
    (e: RoundEnd) => {
      countEnd(e, null);
      record(e);
    },
    [countEnd, record],
  );

  const again = useCallback(() => {
    trackAgain(game, { ...arms, stars: lastStars.current });
    setScore(0);
    setGoal(null);
    start();
  }, [start, game, arms]);

  const Game = GAMES[game];
  const over = state.phase === 'over';
  return (
    <ArcadeShell
      holiday={holiday}
      game={game}
      score={over ? state.end.score : score}
      onExit={onExit}
      overlay={
        over && best ? (
          <ArcadeResults
            game={game}
            end={state.end}
            settle={state.settle}
            best={best}
            goal={goal}
            headline={t(`holiday.arcade.${game}.${state.end.won ? 'win' : 'over'}`)}
            onAgain={again}
            onHub={onExit}
            onBoard={() => setBoard(game)}
            onPlayers={() => {
              setRoster(null);
              again();
            }}
          />
        ) : undefined
      }
    >
      <Game
        key={state.key}
        content={{ seed: state.seed }}
        roster={roster}
        onRoster={setRoster}
        onScore={setScore}
        onEnd={end}
        onOver={matchOver}
        holdStart={firstMove.variant === 'hold'}
        best={starsOn ? chase : null}
        onFirstMove={onFirstMove}
      />
      {board && (
        <ArcadeBoardSheet
          open
          onClose={() => setBoard(null)}
          holiday={holiday}
          game={board}
          onGame={setBoard}
          surface="results"
          onPlay={(g) => {
            setBoard(null);
            if (g === game) again();
            else onPick?.(g);
          }}
        />
      )}
    </ArcadeShell>
  );
}
