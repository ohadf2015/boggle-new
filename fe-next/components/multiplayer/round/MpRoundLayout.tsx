'use client';

import { memo, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useClassroomBoard } from '@/components/education/live/classroomBoard';
import { useShouldReduceMotion } from '@/contexts/AccessibilityContext';
import { toMpRoster, rankOf, type MpRosterPlayer, type MpRosterScoreLike, type MpRosterUserLike } from '@/lib/multiplayer/roster';
import { useClassroomPressure } from '@/hooks/gameState/classroomPressureStore';
import { isLeaderboardHidden } from '@/shared/utils/classroomPressure';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { RoundNewsSlot } from '@/components/game/RoundNews';
import { MpCallouts, MpRosterStrip } from '../shell';
import { WordsLadder, type LadderWord } from '../desktop/WordsLadder';
import { MpRoundHud } from './MpRoundHud';
import { MpScoreFloaters } from './MpScoreFloaters';
import { MpRecentWords } from './MpRecentWords';
import { MODE_TEXT, FALLBACK_MODE_ICON, MODE_ICONS, roundModeMeta } from './roundModes';
import { useRoundJuice, type RoundSocket } from './useRoundJuice';
import { mergeServerWords, useServerAcceptedWords } from './useServerAcceptedWords';
import { useRoundFrameToastLane } from './useRoundToastLane';
import { MpRoundRailContext, MpRoundTrayContext, type MpRoundTrayValue } from './MpRoundTray';
import { Board3dProvider } from '@/components/board/depth/board3dContext';
import { BoardArena } from '@/components/board/depth/BoardArena';
import { useBoard3d } from '@/components/board/depth/useBoard3d';
import depthStyles from '@/components/board/depth/depth.module.css';
import styles from './round.module.css';

interface FoundWordLike {
  word: string;
  score?: number;
  timestamp?: number;
  isValid?: boolean | null;
  duplicate?: boolean;
}

const counts = (w: FoundWordLike) => w.isValid !== false && !w.duplicate;

/** Valid, non-duplicate words, each once (an optimistic add + the server echo can list a word twice). */
function uniqueFound(words: readonly FoundWordLike[]): FoundWordLike[] {
  const seen = new Set<string>();
  return words.filter((w) => {
    const key = w.word.toLowerCase();
    if (!counts(w) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export interface MpRoundLayoutProps {
  meId: string;
  gameMode: string | null | undefined;
  remainingTime: number | null | undefined;
  totalTime: number | null | undefined;
  /** Live standings (server scores). */
  leaderboard: readonly MpRosterScoreLike[] | undefined;
  /** Seat list (updateUsers) — merged so a fresh round never reads "0 players". */
  users?: readonly MpRosterUserLike[];
  /** My found words (drives the found pill and the desktop ladder). */
  foundWords: readonly FoundWordLike[];
  /** Client combo chain — drives the meter only, never the points. */
  comboLevel: number;
  /** False while the countdown (or mode reveal) is up: board mounted, hidden. */
  revealed: boolean;
  onExit: () => void;
  /** The mode's play surface (board + word pill), rendered unchanged. */
  canvas: ReactNode;
  /** Live room socket, for server moments mpFeedback does not carry (special word). */
  socket?: RoundSocket | null;
  /** Classroom boss round: the boss strip takes the phone roster slot (desktop: top of the left rail). */
  bossStrip?: ReactNode;
  /** Classroom student economy strip: the phone tray's foot (thumb zone); desktop: the left rail. */
  dock?: ReactNode;
  /** Replaces the HUD combo meter (classroom: the class streak flame). */
  hudBadge?: ReactNode;
  /** Classroom duel owns the voice: overall-rank callouts and lead banners stay quiet. */
  quietRank?: boolean;
  /** Room code: everyone in the room lands on the same side of the 3D board comparison. */
  roomId?: string;
}

/**
 * The in-round frame for host AND joiner, every grid mode. Board isolation
 * (perf rule 4): `canvas` is an element the view builds once per its own
 * render; the HUD, roster and juice read their own inputs in sibling
 * subtrees, so a timer tick or a leaderboard update never touches the board.
 */
function MpRoundLayoutImpl({
  meId,
  gameMode,
  remainingTime,
  totalTime,
  leaderboard,
  users,
  foundWords,
  comboLevel,
  revealed,
  onExit,
  canvas,
  socket,
  bossStrip,
  dock,
  hudBadge,
  quietRank,
  roomId = '',
}: MpRoundLayoutProps) {
  const wide = useMediaQuery('(min-width: 1024px)');
  const { t } = useLanguage();
  const classroom = useClassroomBoard();
  const reduceMotion = useShouldReduceMotion();
  const mode = roundModeMeta(gameMode);
  const board3d = useBoard3d({ gameCode: roomId, eligible: mode.slug === 'classic' && !classroom, live: revealed });
  const ModeIcon = MODE_ICONS[mode.icon] ?? FALLBACK_MODE_ICON;

  // One roster source for host and joiner (lib/multiplayer/roster).
  const prevRoster = useRef<MpRosterPlayer[] | undefined>(undefined);
  const roster = useMemo(() => {
    const next = toMpRoster(leaderboard, users, meId, { previous: prevRoster.current });
    // In-round the crown would read as "the leader" — hosting is a lobby fact.
    for (const p of next) p.isHost = false;
    prevRoster.current = next;
    return next;
  }, [leaderboard, users, meId]);
  const standings = useMemo(() => roster.map((p) => ({ username: p.id, score: p.score })), [roster]);
  const { rank, total } = rankOf(roster, meId);
  const myScore = roster.find((p) => p.id === meId)?.score ?? 0;

  // TRUE hidden: alphabetical seats — the score order itself is the leak.
  const pressure = useClassroomPressure();
  const hideStandings = pressure != null && isLeaderboardHidden(pressure);
  const displayRoster = useMemo(
    () => (hideStandings ? [...roster].sort((a, b) => a.name.localeCompare(b.name)) : roster),
    [roster, hideStandings],
  );

  const juice = useRoundJuice({ meId, standings, remainingTime, socket, quietRank });
  // react-hot-toast leaves the HUD row for this frame's lane (phone: under the roster strip; desktop/TV: start rail).
  useRoundFrameToastLane();

  // My words, each once, with the SERVER's points: the view's list (optimistic
  // add + echo) merged with every server accept — blast submits straight to
  // the socket, so only the server knows its words (pitfall class 3).
  const accepted = useServerAcceptedWords();
  const ladder = useMemo<LadderWord[]>(
    () =>
      mergeServerWords(
        uniqueFound(foundWords).map((w, i) => ({ word: w.word, score: w.score ?? 0, ts: w.timestamp ?? i, userId: meId })),
        accepted,
        meId,
      ),
    [foundWords, accepted, meId],
  );
  const isBlast = mode.slug === 'blast';

  // Phone: a board view that marks a tray slot under its grid gets my words, the callouts and its dock there.
  const [slotNode, setSlotNode] = useState<HTMLElement | null>(null);
  const [dockNode, setDockNode] = useState<HTMLElement | null>(null);
  const [leadNode, setLeadNode] = useState<HTMLElement | null>(null);
  const [railNode, setRailNode] = useState<HTMLElement | null>(null);
  // While a coach card fills the tray, shouts move to the roster row; one already shown does not replay there.
  const [nudge, setNudge] = useState<{ up: boolean; seen?: string }>({ up: false });
  const calloutIdRef = useRef<string | undefined>(undefined);
  calloutIdRef.current = juice.callout?.id;
  const onNudge = useCallback((up: boolean) => setNudge({ up, seen: calloutIdRef.current }), []);
  const trayValue = useMemo<MpRoundTrayValue | null>(() => (wide ? null : { registerSlot: setSlotNode, dockNode, leadNode, onNudge }), [wide, dockNode, leadNode, onNudge]);
  const inTray = !wide && slotNode !== null;
  /* Word-hunt's clue strip already teaches; its rule stays on the countdown. */
  const recentWords = <MpRecentWords words={ladder} label={inTray ? undefined : t('mpUi.round.yourWords')} emptyHint={mode.slug === 'wordHunt' ? undefined : t(mode.ruleKey)} />;
  const calloutsInRow = inTray && nudge.up;
  const callouts = <MpCallouts callout={juice.callout?.id === nudge.seen ? null : juice.callout} banners={juice.banners} onBannerDone={juice.dropBanner} rail={wide} row={calloutsInRow} />;

  return (
    <MpRoundTrayContext.Provider value={trayValue}>
    <MpRoundRailContext.Provider value={wide ? railNode : null}>
    <Board3dProvider value={board3d}>
    <div data-testid="mp-round-layout" data-mode={mode.slug} className={cn(styles.layout, (classroom ? 'relative flex-1 min-h-0 w-full h-full bg-edu-page' : 'relative flex-1 min-h-0 w-full h-full bg-neo-navy'), board3d.on && depthStyles.stage)}>
      {board3d.on && <BoardArena comboLevel={comboLevel} />}
      <div className={cn(styles.areaHud, 'relative z-20 min-w-0')}>
        <MpRoundHud
          remainingTime={Math.max(0, remainingTime ?? 0)}
          totalTime={totalTime ?? 0}
          score={myScore}
          gain={juice.gain}
          rank={rank}
          total={total}
          rankFlipKey={juice.rankFlipKey}
          comboLevel={comboLevel}
          hudBadge={hudBadge}
          onExit={onExit}
        />
      </div>

      {/* Phone: live roster strip under the HUD */}
      <div className={cn(styles.areaRoster, 'relative min-w-0 px-3 pb-1 [body:has([data-covers-roster])_&]:invisible')}>
        {/* At most four seats (the rest fold into "+N"; I always stay visible). From
            four seats a name only fits as "P…", so names go screen-reader-only and
            the avatars + scores carry the strip. */}
        {calloutsInRow && <div className="pointer-events-none visible absolute inset-x-2 -top-1 bottom-0 z-20">{callouts}</div>}
        <RoundNewsSlot shape="row" className="visible inset-x-2 -top-1 bottom-0" />
        {bossStrip && !wide ? bossStrip : (
          <MpRosterStrip
            players={displayRoster}
            meId={meId}
            layout="row"
            max={4}
            showScores={!hideStandings}
            className={cn('justify-center gap-1.5', displayRoster.length >= 4 && '[&_[data-player]>span[dir=auto]]:sr-only')}
          />
        )}
      </div>

      {/* Desktop: roster rail */}
      <aside className={cn(styles.areaLeft, 'min-h-0 flex-col gap-2 pt-3')} aria-label={t('mpUi.round.players')}>
        {bossStrip && wide && <div className="-mx-2 mb-6">{bossStrip}</div>}
        <h2 className={classroom ? 'font-neo-display font-bold uppercase tracking-wider text-xs tv:text-lg text-edu-ink/60 px-1' : 'font-neo-display font-bold uppercase tracking-wider text-xs tv:text-lg text-neo-white/60 px-1'}>{t('mpUi.round.players')}</h2>
        {/* Full height, like YOUR WORDS opposite: the column is framed, never a void under a short roster. */}
        <div data-testid="mp-rail-roster" className={classroom ? 'flex-1 min-h-0 overflow-y-auto rounded-neo border-3 border-neo-black bg-edu-surface shadow-hard p-3 tv:p-4' : 'flex-1 min-h-0 overflow-y-auto rounded-neo border-3 border-neo-black bg-neo-navy-light shadow-hard p-3 tv:p-4'}>
          <MpRosterStrip
            players={displayRoster}
            meId={meId}
            layout="rail"
            showScores={!hideStandings}
            className={cn(
              // A name shows whole or wraps to two lines (handles have no spaces:
              // break anywhere) — never "RndHostclassicho…". The score keeps its width.
              '[&_[data-player]>span[dir=auto]]:whitespace-normal [&_[data-player]>span[dir=auto]]:line-clamp-2 [&_[data-player]>span[dir=auto]]:[overflow-wrap:anywhere] [&_[data-player]>span[dir=auto]]:flex-1 [&_[data-player]>span[dir=auto]]:min-w-0 [&_[data-player]>span[dir=auto]]:leading-tight',
              // 10-ft TV: names + scores at 24px (14px vanishes across a room).
              'tv:gap-4 tv:[&_[data-player]]:gap-3 tv:[&_[data-player]>span:not(:first-child)]:text-2xl',
            )}
          />
        </div>
        {wide && dock}
        {/* The mode, anchoring the column's foot: what everyone is playing, for the room. */}
        <div
          data-testid="mp-rail-mode"
          className={classroom ? 'relative mt-auto shrink-0 rounded-neo border-3 border-neo-black bg-edu-surface shadow-hard p-3 tv:p-5' : 'relative mt-auto shrink-0 rounded-neo border-3 border-neo-black bg-neo-navy-light shadow-hard p-3 tv:p-5'}
        >
          <RoundNewsSlot shape="card" className="-inset-[3px] top-auto min-h-[calc(100%+6px)]" />
          <p className={cn('flex items-center gap-2 font-neo-display font-bold uppercase tracking-wide text-base tv:text-3xl', MODE_TEXT[mode.color])}>
            <ModeIcon aria-hidden="true" className="shrink-0 w-5 h-5 tv:w-8 tv:h-8" />
            <span dir="auto">{t(mode.nameKey)}</span>
          </p>
          <p dir="auto" className={classroom ? 'mt-1 tv:mt-2 text-sm tv:text-xl font-bold leading-snug text-edu-ink/70 text-balance' : 'mt-1 tv:mt-2 text-sm tv:text-xl font-bold leading-snug text-neo-white/70 text-balance'}>
            {t(mode.ruleKey)}
          </p>
        </div>
      </aside>

      {/* The play surface — mounted from the start, hidden until GO */}
      <div
        data-testid="mp-round-canvas"
        aria-hidden={revealed ? undefined : 'true'}
        className={cn(
          styles.areaBoard,
          styles.fillBoard,
          // Blast keeps its board, word area and clear strip; the round HUD owns exit, clock and score.
          isBlast && styles.blastCanvas,
          'relative min-h-0 min-w-0 flex flex-col',
          !revealed && 'invisible',
          // The drop runs once, when the class lands (the GO render).
          revealed && !reduceMotion && !board3d.on && styles.boardDrop,
        )}
      >
        {canvas}
        {/* Phone only: desktop counts in the YOUR WORDS header; blast's clear strip counts its own. */}
        {!isBlast && !inTray && (
          <span
            data-testid="mp-found-pill"
            className={classroom ? 'lg:hidden pointer-events-none absolute bottom-1 end-2 z-10 rounded-full border-2 border-neo-black bg-edu-surface px-2.5 py-0.5 text-xs font-bold text-edu-ink/80 shadow-hard-sm tabular-nums' : 'lg:hidden pointer-events-none absolute bottom-1 end-2 z-10 rounded-full border-2 border-neo-black bg-neo-navy-light px-2.5 py-0.5 text-xs font-bold text-neo-white/80 shadow-hard-sm tabular-nums'}
          >
            {t('mpUi.round.found', { count: ladder.length })}
          </span>
        )}
      </div>

      {/* Desktop: my words */}
      <aside className={cn(styles.areaRight, 'min-h-0 flex-col gap-2 pt-3')} aria-label={t('mpUi.round.yourWords')}>
        <h2 className={classroom ? 'flex items-baseline justify-between gap-2 font-neo-display font-bold uppercase tracking-wider text-xs tv:text-lg text-edu-ink/60 px-1' : 'flex items-baseline justify-between gap-2 font-neo-display font-bold uppercase tracking-wider text-xs tv:text-lg text-neo-white/60 px-1'}>
          {t('mpUi.round.yourWords')}
          <span data-testid="mp-words-count" className="rounded-full bg-neo-lime px-2 text-neo-black tabular-nums">{ladder.length}</span>
        </h2>
        <div className={classroom ? 'relative flex-1 min-h-0 overflow-hidden rounded-neo border-3 border-neo-black bg-edu-surface shadow-hard flex flex-col' : 'relative flex-1 min-h-0 overflow-hidden rounded-neo border-3 border-neo-black bg-neo-navy-light shadow-hard flex flex-col'}>
          {ladder.length > 0 ? (
            <WordsLadder words={ladder} meId={meId} />
          ) : (
            <div data-testid="mp-words-empty" className="m-auto flex flex-col items-center gap-3 tv:gap-5 p-6 text-center">
              {/* A ghost of the first ladder row: shows WHAT lands here, not "nothing". */}
              <div aria-hidden="true" className={classroom ? 'flex w-40 tv:w-64 items-center justify-between rounded-neo border-2 border-dashed border-edu-line/30 px-3 py-1.5 tv:py-3 font-neo-display font-bold uppercase text-edu-ink/40 text-sm tv:text-2xl' : 'flex w-40 tv:w-64 items-center justify-between rounded-neo border-2 border-dashed border-neo-white/30 px-3 py-1.5 tv:py-3 font-neo-display font-bold uppercase text-neo-white/40 text-sm tv:text-2xl'}>
                <span>• • •</span>
                <span dir="ltr" className="tabular-nums">+?</span>
              </div>
              <p dir="auto" className={classroom ? 'font-neo-display font-bold uppercase tracking-wide text-base tv:text-3xl text-edu-ink text-balance [overflow-wrap:anywhere]' : 'font-neo-display font-bold uppercase tracking-wide text-base tv:text-3xl text-neo-white text-balance [overflow-wrap:anywhere]'}>{t('mpUi.round.wordsEmpty.title')}</p>
              <p dir="auto" className={classroom ? 'max-w-[16rem] tv:max-w-[22rem] text-sm tv:text-xl font-bold leading-snug text-edu-ink/60 text-balance' : 'max-w-[16rem] tv:max-w-[22rem] text-sm tv:text-xl font-bold leading-snug text-neo-white/60 text-balance'}>{t('mpUi.round.wordsEmpty.body')}</p>
            </div>
          )}
          {/* Rank and combo shouts land beside the board, at the foot of my words. */}
          {wide && <div data-testid="mp-rail-callouts" className="absolute inset-x-0 bottom-0">{callouts}</div>}
        </div>
        <div ref={setRailNode} className="shrink-0 empty:hidden" />
      </aside>

      {/* Juice lanes: my words on a trayless phone board, floaters toward the score */}
      <div className={cn(styles.areaBoard, 'pointer-events-none relative z-30')}>
        {/* The callout stage sits in the board area's free band: above the pill
            for classic, below the clue strip + life bar for word-hunt, below
            the clear strip for blast. */}
        {!inTray && (
          <div
            data-testid="mp-callout-stage"
            className={cn('absolute inset-x-0 top-0 px-3', mode.slug === 'wordHunt' && 'top-[calc(132px*var(--mp-u,1))]', isBlast && 'top-[52px]')}
          >
            {recentWords}
            {!wide && <div className="relative">{callouts}</div>}
          </div>
        )}
        <span data-testid="mp-reject-sr" aria-live="polite" className="sr-only">{juice.rejectText ?? ''}</span>
        {!board3d.on && <MpScoreFloaters floaters={juice.floaters} />}
      </div>
      {juice.timeUp && (
        <div className={cn(styles.areaBoard, 'pointer-events-none relative z-40 flex items-center justify-center')}>
          <span
            data-testid="mp-time-up"
            className={cn(
              'rounded-neo border-4 border-neo-black bg-neo-pink px-6 py-2 shadow-hard-lg font-neo-display font-bold uppercase text-5xl lg:text-7xl text-neo-black',
              !reduceMotion && styles.timeSlam,
            )}
          >
            {t('mpUi.round.timeUp')}
          </span>
        </div>
      )}
      {!wide && !inTray && dock && <div className={cn(styles.areaDock, 'min-w-0 pt-1')}>{dock}</div>}
      {inTray && slotNode && createPortal(
        <div data-testid="mp-round-tray" className="pointer-events-none flex min-h-0 flex-1 flex-col gap-1 pt-1 [container-type:size]">
          <div ref={setLeadNode} data-testid="mp-round-tray-lead" className="shrink-0 empty:hidden" />
          {/* Short tray: the pills fold to the count line before anything touches the grid. */}
          <div data-testid="mp-callout-stage" className="min-h-0 flex-1 overflow-hidden [container-type:size]">
            <p className={classroom ? 'flex items-center justify-between px-3 font-neo-display text-[11px] font-bold uppercase leading-[14px] tracking-wider text-edu-ink/50' : 'flex items-center justify-between px-3 font-neo-display text-[11px] font-bold uppercase leading-[14px] tracking-wider text-neo-white/50'}>
              <span dir="auto">{t('mpUi.round.yourWords')}</span>
              <span className="tabular-nums">{t('mpUi.round.found', { count: ladder.length })}</span>
            </p>
            <div data-testid="mp-tray-words" className="[@container(max-height:44px)]:hidden">{recentWords}</div>
            {!calloutsInRow && <div className="relative">{callouts}</div>}
          </div>
          <div ref={setDockNode} className="pointer-events-auto shrink-0">{dock}</div>
        </div>,
        slotNode,
      )}
    </div>
    </Board3dProvider>
    </MpRoundRailContext.Provider>
    </MpRoundTrayContext.Provider>
  );
}

export const MpRoundLayout = memo(MpRoundLayoutImpl);
MpRoundLayout.displayName = 'MpRoundLayout';
