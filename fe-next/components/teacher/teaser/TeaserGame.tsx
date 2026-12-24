'use client';

import { AnimatePresence, m } from 'framer-motion';
import { Clock, Play, RotateCcw, Users } from 'lucide-react';
import AvatarLite from '@/components/AvatarLite';
import { EduMascot } from '@/components/education/EduMascot';
import { CelebrationBurst, CountUp, EDU_MOTION, Pop, useReducedMotionSafe } from '@/components/education/motion';
import { LeaderboardRowReorder } from '@/components/motion/LeaderboardRowReorder';
import { NB_BLOCK, NB_PRIMARY, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { displayDemoWord, landingDemoBoard, landingHintPath } from '@/lib/education/landingDemoBoards';
import { TEASER_CLASSMATES, TEASER_ROUND_SECONDS, wordPoints, type TeaserPlayerId, type TeaserRow } from '@/lib/education/teaserRound';
import { fillTeaser, type TeacherTeaserCopy } from '@/lib/education/pro/teacherTeaserCopy';
import { cn } from '@/lib/utils';
import { TeaserBoard } from './TeaserBoard';
import { useTeaserRound } from './useTeaserRound';

// 0, 1, I and O never appear in a real class code, so nobody can join this one.
const SAMPLE_CODE = 'PLAY01';
const LAST_SECONDS = 10;
const PODIUM = [
  { place: 2, tone: 'bg-neo-cyan', height: 'h-14' },
  { place: 1, tone: 'bg-neo-yellow', height: 'h-20' },
  { place: 3, tone: 'bg-neo-pink', height: 'h-10' },
] as const;

const avatarId = (id: TeaserPlayerId) => `teaser-${id}`;

/** A real-looking class game the teacher plays as one of the students. No account data, no network. */
export function TeaserGame({ copy, language }: { copy: TeacherTeaserCopy; language: string }) {
  const still = useReducedMotionSafe();
  const round = useTeaserRound(language, still);
  const { letters } = landingDemoBoard(language);
  const { phase, found, targets, secondsLeft, ranking } = round;
  const playing = phase === 'playing';
  const hint = playing && round.path.length === 0 ? landingHintPath(language, found) : null;
  const nameOf = (id: TeaserPlayerId) => (id === 'you' ? copy.you : copy.classmates[TEASER_CLASSMATES.indexOf(id)]);

  return (
    <section data-testid="teaser-game" data-phase={phase} aria-label={copy.gameLabel} className="edu-card relative min-w-0 overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b-[3px] border-edu-line bg-neo-cyan px-3 py-2 text-neo-black sm:px-5">
        <h2 className="min-w-0 truncate font-neo-display text-base font-black sm:text-lg">{copy.gameLabel}</h2>
        <p className="flex shrink-0 items-center gap-2 text-xs font-bold">
          <span className="max-sm:sr-only">{copy.codeLabel}</span>
          <m.bdi
            dir="ltr"
            initial={still ? false : { scale: 0.6, rotate: -6 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...EDU_MOTION.spring.pop, delay: 0.15 }}
            className="rounded-neo border-2 border-neo-black bg-neo-lime px-2 font-neo-display text-xl font-black tracking-[0.14em] shadow-hard-sm"
          >
            {SAMPLE_CODE}
          </m.bdi>
        </p>
      </header>

      {phase === 'done'
        ? <Podium copy={copy} ranking={ranking} nameOf={nameOf} found={found} targets={targets} language={language} still={still} onAgain={round.start} />
        : (
          <div className="grid gap-4 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)] sm:p-5">
            <div className="relative min-w-0">
              <div className="mb-3 min-h-9">
                {playing ? <TimeBar secondsLeft={secondsLeft} label={fillTeaser(copy.timeLeft, { n: secondsLeft })} still={still} /> : (
                  <p role="status" className="flex items-center gap-2 font-neo-body text-sm font-bold text-edu-ink">
                    <Users aria-hidden="true" className="size-5 shrink-0" strokeWidth={2.5} />
                    {round.joined < TEASER_CLASSMATES.length ? copy.joining : copy.ready}
                  </p>
                )}
              </div>
              <TeaserBoard
                letters={letters}
                path={round.path}
                hintTile={hint ? hint[0] : null}
                live={playing}
                rtl={copy.dir === 'rtl'}
                still={still}
                label={copy.hint}
                onTouch={round.touch}
                onLift={round.lift}
              />
              <CelebrationBurst playing={found.length > 0} burstKey={found.length} count={14} />
              {phase === 'lobby' ? (
                <div className="absolute inset-x-0 bottom-0 top-9 grid place-items-center">
                  <button type="button" data-testid="teaser-start" onClick={round.start} className={cn(NB_PRIMARY, 'px-6')}>
                    <Play aria-hidden="true" className="size-6 fill-current rtl:-scale-x-100" />
                    {copy.start}
                  </button>
                </div>
              ) : null}
              {phase === 'countdown' ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 top-9 grid place-items-center" role="status">
                  <m.span
                    key={round.count}
                    initial={{ scale: 2.1, rotate: -12 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={EDU_MOTION.spring.pop}
                    className="grid size-28 place-items-center rounded-full border-4 border-neo-black bg-neo-yellow font-neo-display text-7xl font-black text-neo-black shadow-hard-xl"
                  >
                    {round.count}
                  </m.span>
                </div>
              ) : null}
            </div>
            <Scores ranking={ranking} joined={round.joined} started={phase !== 'lobby'} nameOf={nameOf} still={still} />
            <div className="min-h-9 sm:col-span-2">
              {found.length === 0 ? (
                <p className="text-center font-neo-body text-sm font-bold text-edu-ink/80">{copy.hint}</p>
              ) : (
                <ul aria-live="polite" className="flex flex-wrap items-center justify-center gap-2">
                  {found.map((word) => (
                    <li key={word}>
                      <Pop>
                        <span className="inline-flex items-center gap-1.5 rounded-neo border-2 border-neo-black bg-neo-lime px-2 py-0.5 font-neo-display text-base font-black text-neo-black">
                          {displayDemoWord(word, language)}
                          <bdi dir="ltr" className="text-xs">+{wordPoints(word)}</bdi>
                        </span>
                      </Pop>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
    </section>
  );
}

function TimeBar({ secondsLeft, label, still }: { secondsLeft: number; label: string; still: boolean }) {
  const last = secondsLeft <= LAST_SECONDS;
  return (
    <div role="timer" aria-label={label} className="flex items-center gap-2 text-edu-ink">
      <Clock aria-hidden="true" className="size-5 shrink-0" strokeWidth={2.5} />
      <span className="h-5 flex-1 overflow-hidden rounded-full border-[3px] border-neo-black bg-edu-paper">
        <m.span
          className={cn('block h-full origin-left rtl:origin-right', last ? 'bg-neo-pink' : 'bg-neo-lime')}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: secondsLeft / TEASER_ROUND_SECONDS }}
          transition={{ duration: still ? 0 : 1, ease: 'linear' }}
        />
      </span>
      <m.span
        key={last && !still ? secondsLeft : 'calm'}
        initial={last && !still ? { scale: 1.35 } : false}
        animate={{ scale: 1 }}
        className="w-8 text-end font-neo-display text-xl font-black tabular-nums"
      >
        {secondsLeft}
      </m.span>
    </div>
  );
}

function Scores({ ranking, joined, started, nameOf, still }: {
  ranking: TeaserRow[];
  joined: number;
  started: boolean;
  nameOf: (id: TeaserPlayerId) => string;
  still: boolean;
}) {
  const inRoom = new Set<TeaserPlayerId>(['you', ...TEASER_CLASSMATES.slice(0, joined)]);
  const top = Math.max(1, ...ranking.map((r) => r.score));
  return (
    <LeaderboardRowReorder
      rows={ranking.filter((r) => inRoom.has(r.id))}
      className="grid min-w-0 content-start gap-2 max-sm:grid-cols-2"
      renderRow={(row) => (
        <m.div
          data-player={row.id}
          initial={still ? false : { x: 40, scale: 0.6 }}
          animate={{ x: 0, scale: 1 }}
          transition={EDU_MOTION.spring.pop}
          className={cn('rounded-neo border-[3px] border-neo-black px-2 py-1.5 text-neo-black', row.id === 'you' ? 'bg-neo-yellow' : 'bg-edu-paper')}
        >
          <span className="flex items-center gap-2">
            <AvatarLite userId={avatarId(row.id)} pixelSize={28} />
            <span className="min-w-0 flex-1 truncate font-neo-body text-sm font-black">{nameOf(row.id)}</span>
            {started ? <Pop pulseKey={row.score}><span className="font-neo-display text-base font-black tabular-nums">{row.score}</span></Pop> : null}
          </span>
          {started ? (
            <span aria-hidden="true" className="mt-1 block h-2 overflow-hidden rounded-full border border-neo-black bg-edu-paper">
              <m.span
                className="block h-full origin-left bg-neo-pink rtl:origin-right"
                initial={false}
                animate={{ scaleX: row.score / top }}
                transition={still ? { duration: 0 } : EDU_MOTION.spring.settle}
              />
            </span>
          ) : null}
        </m.div>
      )}
    />
  );
}

function Podium({ copy, ranking, nameOf, found, targets, language, still, onAgain }: {
  copy: TeacherTeaserCopy;
  ranking: TeaserRow[];
  nameOf: (id: TeaserPlayerId) => string;
  found: string[];
  targets: string[];
  language: string;
  still: boolean;
  onAgain: () => void;
}) {
  const won = ranking[0].id === 'you';
  const missed = targets.filter((w) => !found.includes(w));
  return (
    <div data-testid="teaser-podium" className="relative p-4 text-edu-ink sm:p-6">
      <CelebrationBurst playing={won} count={16} />
      <div className="flex items-center justify-center gap-3">
        <EduMascot moment={won ? 'podium' : 'success'} size={96} className="size-20 sm:size-24" />
        <div>
          <p role="status" className="font-neo-display text-2xl font-black leading-tight sm:text-3xl">{won ? copy.won : copy.over}</p>
          <p className="font-neo-body text-sm font-bold">{fillTeaser(copy.found, { found: found.length, total: targets.length })}</p>
        </div>
      </div>
      <ol className="mx-auto mt-3 grid max-w-sm grid-cols-3 items-end gap-2">
        {PODIUM.map(({ place, tone, height }) => {
          const row = ranking[place - 1];
          return (
            <li key={place} className="flex min-w-0 flex-col items-center">
              <m.span
                className="flex w-full flex-col items-center"
                initial={still ? false : { y: -24, scale: 0.5 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ ...EDU_MOTION.spring.pop, delay: 0.25 + (3 - place) * 0.28 }}
              >
                <AvatarLite userId={avatarId(row.id)} pixelSize={place === 1 ? 52 : 42} />
                <span className="mt-1 max-w-full truncate font-neo-body text-sm font-black">{nameOf(row.id)}</span>
              </m.span>
              <m.span
                className={cn('grid w-full origin-bottom place-items-center rounded-t-neo border-[3px] border-b-0 border-neo-black font-neo-display text-xl font-black text-neo-black', tone, height)}
                initial={still ? false : { scaleY: 0.08 }}
                animate={{ scaleY: 1 }}
                transition={{ ...EDU_MOTION.spring.settle, delay: (3 - place) * 0.28 }}
              >
                <CountUp to={row.score} durationMs={700} />
              </m.span>
            </li>
          );
        })}
      </ol>
      <div className="border-t-[3px] border-edu-line pt-4 text-center">
        <p className="font-neo-body text-sm font-black">{missed.length ? copy.reteach : copy.allFound}</p>
        {missed.length ? (
          <ul className="mt-2 flex flex-wrap justify-center gap-2">
            {missed.map((word, i) => (
              <m.li
                key={word}
                initial={still ? false : { y: 14, scale: 0.6 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ ...EDU_MOTION.spring.pop, delay: 1 + i * 0.08 }}
                className="rounded-neo border-2 border-neo-black bg-neo-pink px-2 py-0.5 font-neo-display text-base font-black text-neo-black"
              >
                {displayDemoWord(word, language)}
              </m.li>
            ))}
          </ul>
        ) : null}
        <button type="button" data-testid="teaser-again" onClick={onAgain} className={cn(NB_SMALL, NB_BLOCK.cream, 'mt-4')}>
          <RotateCcw aria-hidden="true" className="size-4" strokeWidth={2.75} />
          {copy.again}
        </button>
      </div>
    </div>
  );
}
