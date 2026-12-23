'use client';

/**
 * LiveClassroomLeaderboard — the live standings of a classroom round.
 *
 *  - `projector`: the room's top N, legible from the back row, re-sorted with
 *    an animated rank swap (the shared `LeaderboardRowReorder` FLIP) whenever
 *    a score moves. Sized to fit its panel at 1920×1080 without scrolling.
 *  - `phone`: ME and the classmate on either side of me, as one compact strip.
 *    No absolute place and no class size — the student HUD's standing rule
 *    (see StudentRankRail): a relative neighbour keeps the pull of a rival
 *    without publishing "#24 / 28".
 *
 * The data is the server's leaderboard payload (`updateLeaderboard`, restored
 * inside the reconnect `startGame`); nothing here computes a score. A score
 * going UP is a correct answer: that row bursts (bounded), pops "+N" and plays
 * the mode sting. Scores already present on first paint — a refresh restoring
 * the board — are not news and do not celebrate. The host never appears: a
 * classroom teacher projects, she does not play.
 */

import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { AdaptiveMotion } from '@/components/motion/AdaptiveMotion';
import { BoundedConfettiBurst } from '@/components/motion/BoundedConfettiBurst';
import { LeaderboardRowReorder } from '@/components/motion/LeaderboardRowReorder';
import { useModeSting } from '@/hooks/useModeSting';
import { ScoreSparkBurst } from './ScoreSparkBurst';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import type { ClassroomGameMode } from '@/shared/types/vocabQuiz';

export type LeaderboardVariant = 'phone' | 'projector';

/** The slice of a server leaderboard row this board reads. */
export interface LiveBoardEntry {
  username: string;
  score: number;
  isHost?: boolean;
}

export interface LiveClassroomLeaderboardProps {
  leaderboard: ReadonlyArray<LiveBoardEntry>;
  /** Whose phone this is (phone variant). */
  currentPlayer?: string;
  variant?: LeaderboardVariant;
  /** Rows on the projector (default 8 — what fits a 1080p half-panel). */
  topN?: number;
  /** Mode for the sting. */
  gameMode?: string | null;
  /**
   * Phone: render MY slot yourself (the student HUD puts its own score chip
   * there), so the strip is one row — me between my two neighbours.
   */
  renderMe?: (row: LiveBoardEntry) => ReactNode;
  className?: string;
}

/** How long a burst / "+N" stays up. */
const POP_MS = 900;
const LONG_NAME = 10;
const NAME_SIZE = 'text-3xl max-md:text-xl md:[@media(max-height:1000px)]:text-2xl lg:[@media(min-height:1001px)]:text-4xl';
// Two lines at this size fit inside the rank badge's height, so a long name never grows the row and shifts the row fit.
const LONG_NAME_SIZE = 'text-xl max-md:text-base md:[@media(max-height:1000px)]:text-lg lg:[@media(min-height:1001px)]:text-2xl leading-[1.05]';

/** The projector stings at most once per window — 30 phones scoring at once is one cheer, not 30. */
const STING_WINDOW_MS = 1200;

interface Pop {
  delta: number;
  id: number;
}

let popSeq = 0;

/**
 * Per-player score increases since the previous payload. The first payload
 * seen is the baseline, so a restored board never fires.
 */
function useScorePops(
  entries: ReadonlyArray<LiveBoardEntry>,
  onIncrease: (pops: Record<string, Pop>) => void
): Record<string, Pop> {
  const prevRef = useRef<Map<string, number> | null>(null);
  const onIncreaseRef = useRef(onIncrease);
  onIncreaseRef.current = onIncrease;
  const [pops, setPops] = useState<Record<string, Pop>>({});
  // Each pop owns its clear-timer. They must NOT be cancelled when the next
  // payload lands — a second scorer inside the window left the first "+N" up
  // for the rest of the round. Cleared only on unmount.
  const timersRef = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = new Map(entries.map((e) => [e.username, e.score]));
    if (!prev) return;
    const ups: Record<string, Pop> = {};
    for (const e of entries) {
      const before = prev.get(e.username);
      if (before !== undefined && e.score > before) ups[e.username] = { delta: e.score - before, id: ++popSeq };
    }
    if (Object.keys(ups).length === 0) return;
    setPops((p) => ({ ...p, ...ups }));
    onIncreaseRef.current(ups);
    const ids = new Set(Object.values(ups).map((u) => u.id));
    const timer = setTimeout(() => {
      timersRef.current.delete(timer);
      setPops((p) => {
        const next: Record<string, Pop> = {};
        for (const [name, pop] of Object.entries(p)) if (!ids.has(pop.id)) next[name] = pop;
        return next;
      });
    }, POP_MS);
    timersRef.current.add(timer);
  }, [entries]);

  return pops;
}

/** "+N" that rises off a projector score. Transform-led, bounded to the row. */
function ScorePop({ pop }: { pop: Pop }) {
  return (
    <AdaptiveMotion.span
      key={pop.id}
      data-testid="live-board-pop"
      dir="ltr"
      initial={{ y: 10, scale: 0.6, opacity: 0 }}
      animate={{ y: 0, scale: 1.1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 22 }}
      className={cn(
        'pointer-events-none absolute top-2 end-44 max-md:hidden @[52rem]:hidden z-10 rounded-neo border-2 border-neo-black bg-neo-lime',
        'px-2 py-0.5 font-neo-display text-2xl font-black text-neo-black tabular-nums shadow-hard-sm'
      )}
    >
      {`+${pop.delta}`}
    </AdaptiveMotion.span>
  );
}

function PhoneStrip({
  rows,
  me,
  pops,
  pointsLabel,
  dir,
  renderMe,
  className,
}: {
  rows: ReadonlyArray<LiveBoardEntry>;
  me: string;
  pops: Record<string, Pop>;
  pointsLabel: string;
  dir: 'ltr' | 'rtl';
  renderMe?: (row: LiveBoardEntry) => ReactNode;
  className?: string;
}) {
  const myIndex = rows.findIndex((r) => r.username === me);
  if (myIndex === -1) return null;
  const view = rows.slice(Math.max(0, myIndex - 1), myIndex + 2);

  return (
    <div data-gr-block="" dir={dir} className={cn('flex items-stretch justify-center gap-1.5', className)}>
      {view.map((row) => {
        const isMe = row.username === me;
        const above = rows.indexOf(row) < myIndex;
        const pop = pops[row.username];
        const Icon = isMe ? null : above ? ChevronUp : ChevronDown;
        if (isMe && renderMe) {
          return (
            <AdaptiveMotion.div
              key={row.username}
              layout
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              data-testid="live-board-row"
              data-player={row.username}
              data-me="true"
              className="relative min-w-0 shrink-0"
            >
              {renderMe(row)}
            </AdaptiveMotion.div>
          );
        }
        return (
          <AdaptiveMotion.div
            key={row.username}
            layout
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            data-testid="live-board-row"
            data-player={row.username}
            data-me={String(isMe)}
            className={cn(
              'relative flex min-w-0 items-center gap-1 rounded-neo border-neo px-2 py-1 shadow-hard-sm select-none',
              'font-neo-display',
              isMe
                ? 'max-w-[9.5rem] bg-neo-cyan edu-sky:bg-neo-cyan text-neo-black edu-sky:text-neo-black border-neo-black edu-sky:border-neo-black'
                : 'max-w-[6rem] bg-neo-navy-light edu-sky:bg-edu-surface text-neo-cream edu-sky:text-edu-ink border-neo-cream/40 edu-sky:border-edu-line'
            )}
          >
            {pop && <ScoreSparkBurst id={pop.id} />}
            {Icon && <Icon className="relative h-3 w-3 shrink-0" aria-hidden="true" />}
            <span className="relative truncate text-xs font-black">{row.username}</span>
            <AdaptiveMotion.span
              animate={{ scale: pop ? [1, 1.45, 1] : 1 }}
              transition={{ duration: 0.35 }}
              className="relative text-xs font-black tabular-nums"
            >
              {row.score}
            </AdaptiveMotion.span>
            {isMe && (
              <span className="relative text-xs font-bold uppercase tracking-wide opacity-80">{pointsLabel}</span>
            )}
          </AdaptiveMotion.div>
        );
      })}
    </div>
  );
}

function ProjectorBoard({
  rows,
  pops,
  pointsLabel,
  dir,
  className,
}: {
  rows: ReadonlyArray<LiveBoardEntry>;
  pops: Record<string, Pop>;
  pointsLabel: string;
  dir: 'ltr' | 'rtl';
  className?: string;
}) {
  const reorderRows = useMemo(() => rows.map((r) => ({ ...r, id: r.username })), [rows]);
  const leader = rows[0]?.username;
  // Confetti marks a new leader only: a burst on every score turned a busy class into a confetti storm.
  const [lead, setLead] = useState<{ name: string | undefined; crowned: string | null }>({ name: leader, crowned: null });
  if (lead.name !== leader) setLead({ name: leader, crowned: lead.name === undefined ? null : (leader ?? null) });
  return (
    <div data-gr-block="" dir={dir} className={cn('@container', className)}>
      <LeaderboardRowReorder
        rows={reorderRows}
        className="flex flex-col gap-0 @[52rem]:grid @[52rem]:auto-cols-fr @[52rem]:grid-flow-col @[52rem]:gap-x-4 @[52rem]:[grid-template-rows:repeat(var(--board-rows),auto)]"
        style={{ '--board-rows': Math.ceil(rows.length / 2) } as CSSProperties}
        renderRow={(row, index) => {
          const rank = index + 1;
          const pop = pops[row.username];
          return (
            <div className="py-1.5 max-md:py-1 md:[@media(max-height:1000px)]:py-1 lg:[@media(min-height:1001px)]:py-1">
              <BoundedConfettiBurst trigger={rank === 1 && lead.crowned === row.username} size="md">
                <div
                  data-testid="live-board-row"
                  data-player={row.username}
                  className={cn(
                    'relative flex items-center gap-4 rounded-neo border-4 px-5 py-3 shadow-hard',
                    'max-md:gap-3 max-md:border-[3px] max-md:px-3 max-md:py-1.5 md:[@media(max-height:1000px)]:gap-3 md:[@media(max-height:1000px)]:py-1.5 lg:[@media(min-height:1001px)]:gap-5 lg:[@media(min-height:1001px)]:py-2',
                    'bg-neo-navy edu-sky:bg-edu-surface text-neo-cream edu-sky:text-edu-ink',
                    rank === 1 ? 'border-neo-yellow' : rank <= 3 ? 'border-neo-lime' : 'border-neo-black'
                  )}
                >
                  <span
                    data-testid="live-board-rank"
                    className={cn(
                      'flex h-12 w-12 shrink-0 items-center justify-center rounded-neo border-2 border-neo-black',
                      'font-neo-display text-2xl font-black text-neo-black max-md:h-9 max-md:w-9 max-md:text-xl md:[@media(max-height:1000px)]:h-9 md:[@media(max-height:1000px)]:w-9 md:[@media(max-height:1000px)]:text-xl lg:[@media(min-height:1001px)]:h-14 lg:[@media(min-height:1001px)]:w-14 lg:[@media(min-height:1001px)]:text-3xl',
                      rank === 1 ? 'bg-neo-yellow' : rank <= 3 ? 'bg-neo-lime' : 'bg-neo-cream'
                    )}
                  >
                    {rank}
                  </span>
                  <span title={row.username} className={cn('min-w-0 flex-1 line-clamp-2 font-neo-display font-black [overflow-wrap:anywhere]', Array.from(row.username).length > LONG_NAME ? LONG_NAME_SIZE : NAME_SIZE)}>{row.username}</span>
                  <span className="relative flex shrink-0 items-baseline gap-2">
                    <AdaptiveMotion.span
                      animate={{ scale: pop ? [1, 1.35, 1] : 1 }}
                      transition={{ duration: 0.35 }}
                      className="font-neo-display text-4xl font-black tabular-nums text-neo-lime edu-sky:text-edu-lime-ink max-md:text-2xl md:[@media(max-height:1000px)]:text-3xl lg:[@media(min-height:1001px)]:text-5xl"
                    >
                      {row.score}
                    </AdaptiveMotion.span>
                    <span className="text-sm font-bold uppercase opacity-80">{pointsLabel}</span>
                  </span>
                  {pop && <ScorePop pop={pop} />}
                </div>
              </BoundedConfettiBurst>
            </div>
          );
        }}
      />
    </div>
  );
}

const LiveClassroomLeaderboard = memo<LiveClassroomLeaderboardProps>(
  ({ leaderboard, currentPlayer, variant = 'phone', topN = 8, gameMode, renderMe, className }) => {
    const { t, dir } = useLanguage();
    const { playModeSound } = useModeSting();
    const lastStingRef = useRef(0);

    const sorted = useMemo(
      () => leaderboard.filter((e) => !e.isHost).sort((a, b) => b.score - a.score),
      [leaderboard]
    );

    const pops = useScorePops(sorted, (ups) => {
      if (!gameMode) return;
      if (variant === 'phone') {
        if (currentPlayer && ups[currentPlayer]) playModeSound(gameMode as ClassroomGameMode, 'start');
        return;
      }
      const now = Date.now();
      if (now - lastStingRef.current < STING_WINDOW_MS) return;
      lastStingRef.current = now;
      playModeSound(gameMode as ClassroomGameMode, 'start');
    });

    const pointsLabel = t('education.student.feel.points');
    const textDir = dir === 'rtl' ? 'rtl' : 'ltr';

    if (variant === 'phone') {
      if (!currentPlayer) return null;
      return (
        <PhoneStrip
          rows={sorted}
          me={currentPlayer}
          pops={pops}
          pointsLabel={pointsLabel}
          dir={textDir}
          renderMe={renderMe}
          className={className}
        />
      );
    }
    if (sorted.length === 0) return null;
    return (
      <ProjectorBoard rows={sorted.slice(0, topN)} pops={pops} pointsLabel={pointsLabel} dir={textDir} className={className} />
    );
  }
);

LiveClassroomLeaderboard.displayName = 'LiveClassroomLeaderboard';

export default LiveClassroomLeaderboard;
