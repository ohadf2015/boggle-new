'use client';

import React, { forwardRef, useState, useEffect, useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AdaptiveMotion, AdaptiveAnimatePresence } from '@/components/motion/AdaptiveMotion';
import { cn } from '@/lib/utils';
import type { LetterFeedback } from '@/utils/wordHuntFeedback';
import type { HintLevel } from '@/utils/aiHintGenerator';
import type { AccumulatedClue, TargetAttempt } from './types';
import { MAX_ATTEMPTS, GRAY_LETTER_FADE_DELAY } from './constants';
import { deriveClueBoard, newClueInfo, overlayTones, clueKey, type ClueSlot, type OverlayTone } from './clueBoard';
import type { Language } from '@/types';
import { FeedbackLegend, KnownLettersDisplay } from './SurvivalClueLegend';
import { HuntSolvedRow } from './hunt/HuntSolvedRow';
import { useClassroomBoard } from '@/components/education/live/classroomBoard';
import { ClueCaption } from './ClueCaption';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { hapticClueRevealed } from '@/utils/haptics';

export interface SurvivalClueBoxesProps {
  currentHint: HintLevel | null;
  targetWord: string;
  attempts: TargetAttempt[];
  accumulatedClues: Map<number, AccumulatedClue>;
  revealedLetters: Set<number>;
  /** Multiplayer: letters the server saw in the hidden word through board words, positions unknown. */
  presentLetters?: readonly string[];
  latestAttemptFeedback: LetterFeedback[] | null;
  showFeedbackOverlay: boolean;
  isClueGaining: boolean;
  skipAnimations: boolean;
  gameDir: 'ltr' | 'rtl';
  t: (key: string, params?: Record<string, string | number>) => string;
  /** Formed word currently equals target length — submitting will consume a try. */
  matchesTargetLength?: boolean;
  /**
   * Force the short-landscape compact treatment (small tiles, tight spacing,
   * collapsed reserved slots) regardless of the `cramped` media query.
   * Word Hunt MP sets this on wide-but-short viewports (e.g. 1530×695) where the
   * grid would otherwise be squished by the full-size clue boxes. SP daily
   * survival never passes it, so its behaviour is unchanged.
   */
  compact?: boolean;
  /**
   * Daily Word Hunt: name the goal ("Find the hidden 5-letter word") in the reserved warning slot
   * until the first guess, and say which words are free and which spend a try. MP keeps its copy.
   */
  explainRules?: boolean;
  /** The hidden word once found: its boxes turn over to it, above any guess feedback. */
  solvedWord?: string | null;
  language?: Language;
}

/**
 * Clue-cell colours. Fills take black ink (DESIGN.md contrast rule: white text
 * on a bright fill is unreadable). Green stays emerald, not neo-lime, because
 * lime already means "good word" on the Hunt board. An empty cell is a raised,
 * dashed slot so it reads as a space to fill rather than a black hole on the
 * navy. text-neo-white flips to charcoal in calm mode (globals.css).
 */
const CLUE_GREEN = "bg-emerald-400 border-neo-black text-neo-black";
const CLUE_YELLOW = "bg-amber-400 border-neo-black text-neo-black";
/** A letter already placed: outlined, so a repeat never reads as a new wrong-spot clue. */
const CLUE_PLACED = "bg-transparent border-emerald-400/70 text-emerald-300";
/** In the word, position unknown (a word longer than the hidden one). */
const CLUE_PRESENT = "bg-transparent border-amber-400 text-amber-300";
const CLUE_UNKNOWN = "bg-neo-navy-elevated border-dashed border-neo-white/45 text-neo-white";
const CLUE_UNKNOWN_CLASSROOM = "bg-edu-tile border-dashed border-edu-line/50 text-edu-ink";

/**
 * Clue-tile size classes, keyed by word length. `compact` returns small fixed
 * sizes (mirroring the `cramped` values) so a tight column on a wide
 * screen gets the same breathing room a short phone already does. The default
 * branch keeps the responsive sizes for normal play.
 */
function tileSizeClass(wordLength: number, compact?: boolean): string {
  if (compact) {
    return wordLength <= 4
      ? 'w-7 h-7 text-xs rounded border'
      : wordLength <= 8
        ? 'w-6 h-6 text-[10px] rounded border'
        : 'w-5 h-5 text-[9px] rounded border';
  }
  return wordLength <= 4
    ? 'shadow-hard w-11 h-11 sm:w-12 sm:h-12 text-lg sm:text-xl cramped:w-10 cramped:h-10 cramped:text-lg cramped:shadow-none!'
    : wordLength <= 6
      ? 'shadow-hard w-10 h-10 sm:w-11 sm:h-11 text-base sm:text-lg cramped:w-10 cramped:h-10 cramped:text-lg cramped:shadow-none!'
      : wordLength <= 8
        ? 'shadow-hard w-8 h-8 sm:w-10 sm:h-10 text-sm sm:text-base cramped:w-8 cramped:h-8 cramped:text-base cramped:shadow-none!'
        : 'shadow-hard w-7 h-7 sm:w-9 sm:h-9 text-xs sm:text-sm cramped:w-7 cramped:h-7 cramped:text-sm cramped:shadow-none!';
}

/**
 * Clue boxes display with feedback overlay and hint system
 */
export const SurvivalClueBoxes = forwardRef<HTMLDivElement, SurvivalClueBoxesProps>(({
  currentHint,
  targetWord,
  attempts,
  accumulatedClues,
  revealedLetters,
  presentLetters,
  latestAttemptFeedback,
  showFeedbackOverlay,
  isClueGaining,
  skipAnimations,
  gameDir,
  t,
  matchesTargetLength = false,
  compact = false,
  explainRules = false,
  solvedWord = null,
  language,
}, ref) => {
  // What each box showed when the row last settled: only boxes that changed since then drop in.
  const [settled, setSettled] = useState<string[]>([]);
  const classroom = useClassroomBoard();
  const hint = currentHint?.hint ?? '';
  // The flashing word counts as known even before it lands in `attempts`.
  const latestIsLast = !!latestAttemptFeedback && attempts[attempts.length - 1]?.feedback === latestAttemptFeedback;
  const known = useMemo(() => {
    const present = [...new Set((presentLetters ?? []).map((l) => l.toUpperCase()))];
    // Off-board positions: the letters count as seen but mark no slot.
    const seen = present.length ? [{ feedback: present.map((letter) => ({ letter, position: Number.MAX_SAFE_INTEGER, feedback: 'yellow' as const })) }] : [];
    const list = [...seen, ...attempts];
    return latestAttemptFeedback && !latestIsLast ? [...list, { feedback: latestAttemptFeedback }] : list;
  }, [attempts, presentLetters, latestAttemptFeedback, latestIsLast]);
  const [board, before] = useMemo(() => {
    const starter = hint.split(' ').filter((c) => c !== '').map((c, i) => (accumulatedClues.get(i)?.type === 'green' ? accumulatedClues.get(i)!.letter : c));
    const derive = (list: typeof known) => deriveClueBoard({ target: targetWord, language, attempts: list, revealed: revealedLetters, starter });
    const now = derive(known);
    return [now, latestAttemptFeedback ? derive(known.slice(0, -1)) : now];
  }, [hint, accumulatedClues, targetWord, language, known, revealedLetters, latestAttemptFeedback]);
  if (!currentHint) return null;

  const tones = latestAttemptFeedback ? overlayTones(latestAttemptFeedback, board, targetWord.length, language) : [];
  const fresh = newClueInfo(before, board);
  // The caption names only what this word taught: a placed letter or one already listed is old news.
  const learned: LetterFeedback[] = [];
  (latestAttemptFeedback ?? []).forEach((fb, i) => {
    const key = clueKey(fb.letter, language);
    if (tones[i] === 'green' && fresh.greens.includes(fb.position)) learned.push(fb);
    else if ((tones[i] === 'yellow' || tones[i] === 'present') && fresh.letters.includes(key)
      && !learned.some((l) => l.feedback === 'yellow' && clueKey(l.letter, language) === key)) learned.push({ ...fb, feedback: 'yellow' });
  });
  const noCluesYet = board.slots.every((slot) => !slot) && board.wrongSpot.length === 0;

  const showMatchWarning = matchesTargetLength && !showFeedbackOverlay;
  const showCaption = explainRules && showFeedbackOverlay && !!latestAttemptFeedback && !solvedWord;

  return (
    <AdaptiveMotion.div
      ref={ref}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "mx-auto max-w-3xl w-full transition-[border-color,box-shadow] duration-300",
        classroom ? "bg-edu-surface border-neo-black" : "bg-neo-navy/50 border-neo-black/20",
        compact
          ? "px-1.5 py-px mb-0 border rounded-md"
          : "px-3 py-2 mb-0.5 border-2 rounded-neo-lg cramped:py-px cramped:px-1.5 cramped:mb-0 cramped:border cramped:rounded-md",
        showFeedbackOverlay
          ? "clue-feedback-active clue-container-attention animate-pulse ring-2 ring-neo-lime/60"
          : showMatchWarning
            ? "animate-pulse ring-2 ring-neo-pink/80 shadow-hard"
            : isClueGaining
              ? "clue-container-green-glow"
              : "clue-container-glow"
      )}
    >
      {/* Reserved slot — always rendered with a min-height floor so the warning
          appearing (word reaches target length) / disappearing (on submit) never
          reflows the boxes below. Collapses on short landscape where the warning
          is hidden anyway. Mirrors the legend row's min-h reservation. */}
      <div
        data-testid="match-target-warning-slot"
        className={cn(
          "flex items-center justify-center",
          compact
            ? "hidden min-h-0 mb-0"
            : "min-h-[1.5rem] sm:min-h-[1.75rem] mb-1 cramped:hidden cramped:min-h-0 cramped:mb-0",
        )}
      >
        {showMatchWarning && (
          <span
            data-testid="match-target-warning"
            className="text-center text-sm sm:text-base font-black text-neo-pink animate-neo-pop"
            role="status"
            aria-live="polite"
          >
            <AlertTriangle aria-hidden="true" className="inline h-4 w-4 me-1 -mt-0.5" />{t('wordHunt.survival.matchesTargetWarning')}
          </span>
        )}

      </div>
      {/* Tries counter - only count non-discovery attempts */}
      {(() => {
        const targetAttempts = attempts.filter(a => !a.isDiscovery).length;
        const triesRemaining = MAX_ATTEMPTS - targetAttempts;
        // The daily names its goal for the whole run, counting the tries it has left.
        if (explainRules) {
          const tone = triesRemaining <= 2 ? 'danger' : triesRemaining <= 4 ? 'warn' : 'plain';
          return (
            <div className={cn("text-center", compact ? "mb-0.5" : "mb-2 cramped:mb-0.5")}>
              <span
                data-testid="hunt-goal"
                data-tone={tone}
                className={cn(
                  "font-black",
                  tone === 'danger' ? "text-neo-red" : tone === 'warn' ? "text-neo-yellow" : classroom ? "text-edu-ink" : "text-neo-white",
                  "text-base sm:text-lg cramped:text-sm",
                )}
              >
                {t('wordHunt.survival.goal', { count: targetWord.length, tries: triesRemaining })}
              </span>
            </div>
          );
        }
        return (
          <div className={cn("text-center", compact ? "mb-0.5" : "mb-2 cramped:mb-0.5")}>
            <span className={cn(
              "font-black",
              compact ? "text-sm" : "text-xl sm:text-2xl cramped:text-sm",
              triesRemaining <= 2
                ? "text-neo-red"
                : triesRemaining <= 4
                  ? (classroom ? "text-edu-yellow-ink" : "text-neo-yellow")
                  : classroom ? "text-edu-ink" : "text-neo-white"
            )}>
              {triesRemaining}/{MAX_ATTEMPTS} {t('wordHunt.survival.triesLeft')}
            </span>
          </div>
        );
      })()}

      {/* Black boxes for target word OR Letter Feedback Overlay.
          CSS-grid stacking ([&>*]:[grid-area:1/1]) overlaps the exiting + entering
          box rows in ONE cell during the AnimatePresence crossfade — otherwise
          mode="sync" keeps both mounted in normal flow and they wrap to a second
          row, doubling the height for ~150ms and shifting the grid on every submit. */}
      <div data-testid="clue-boxes" dir={gameDir} className="grid w-full [&>*]:[grid-area:1/1] cramped:px-0 px-2">
        <AdaptiveAnimatePresence mode="sync">
          {solvedWord ? (
            <HuntSolvedRow key="solved" word={solvedWord} language={language} sizeClass={tileSizeClass(Array.from(solvedWord).length, compact)} calm={skipAnimations} />
          ) : showFeedbackOverlay && latestAttemptFeedback ? (
            <FeedbackOverlay
              feedback={latestAttemptFeedback}
              tones={tones}
              targetWordLength={targetWord.length}
              skipAnimations={skipAnimations}
              compact={compact}
            />
          ) : (
            <HintBoxes
              slots={board.slots}
              compact={compact}
              settled={settled}
              onSettled={setSettled}
              calm={skipAnimations}
            />
          )}
        </AdaptiveAnimatePresence>
      </div>

      {/* Legend / Known letters indicator. The floor holds the tallest state (chips + legend) so clues arriving never resize the board. */}
      <div className={cn(
        "flex flex-col justify-center",
        compact ? "min-h-0" : explainRules ? "min-h-[52px] sm:min-h-[56px] cramped:min-h-[26px]" : "min-h-[52px] sm:min-h-[56px] cramped:min-h-[44px]",
      )}>
        {/* The legend is one persistent node: swapping it through AnimatePresence kept the exiting copy
            in flow next to the new one, so every release grew this panel ~50px and shrank the board. */}
        <div className="grid [&>*]:[grid-area:1/1]">
          {/* The known-letters cell is empty while a word's letters flash: it names what they mean. */}
          {/* Phones hide the reserved warning slot above, so the spends-a-try warning shows here too. */}
          {showMatchWarning && (
            <span
              data-testid="match-target-warning-compact"
              className="hidden cramped:flex justify-center text-center text-xs font-black text-neo-pink animate-neo-pop"
            >
              <AlertTriangle aria-hidden="true" className="inline h-4 w-4 me-1 -mt-0.5" />{t('wordHunt.survival.matchesTargetWarning')}
            </span>
          )}
          {showCaption && latestAttemptFeedback && (
            <div className="flex justify-center">
              <ClueCaption feedback={learned} anyHit={tones.some((tone) => tone !== 'gray')} t={t} />
            </div>
          )}
          <AdaptiveAnimatePresence mode="sync">
            {!(showFeedbackOverlay && latestAttemptFeedback) && (
              <KnownLettersDisplay
                hideOnCramped={showMatchWarning}
                key="known-letters"
                letters={board.wrongSpot}
                noCluesYet={noCluesYet}
                cue={explainRules ? t('wordHunt.survival.cueShortVsGuess', { count: targetWord.length }) : t('wordHunt.survival.findWordsToReveal')}
                t={t}
              />
            )}
          </AdaptiveAnimatePresence>
        </div>
        {/* The daily's caption says what each colour taught, so its legend shows only on the first word and never on phones. */}
        {(explainRules
          ? showFeedbackOverlay && !!latestAttemptFeedback && attempts.length <= 1
          : (showFeedbackOverlay && latestAttemptFeedback) || ((attempts.length > 0 || board.wrongSpot.length > 0) && !compact)) && (
          <FeedbackLegend t={t} hideOnCramped={showCaption || explainRules} />
        )}
      </div>
    </AdaptiveMotion.div>
  );
});

SurvivalClueBoxes.displayName = 'SurvivalClueBoxes';

// Sub-components

/**
 * Normalizes feedback array to match target word length.
 * - If submitted word is shorter: pads with placeholder feedback
 * - If submitted word is longer: truncates to target length
 */
function normalizeToTargetLength(
  feedback: LetterFeedback[],
  targetLength: number
): LetterFeedback[] {
  if (feedback.length === targetLength) {
    return feedback;
  }

  if (feedback.length > targetLength) {
    // Truncate to target length
    return feedback.slice(0, targetLength);
  }

  // Pad with placeholder feedback for remaining positions
  const normalized = [...feedback];
  for (let i = feedback.length; i < targetLength; i++) {
    normalized.push({
      letter: '?',
      feedback: 'gray',
      position: i,
    });
  }
  return normalized;
}

interface FeedbackOverlayProps {
  feedback: LetterFeedback[];
  tones: OverlayTone[];
  targetWordLength: number;
  skipAnimations: boolean;
  compact?: boolean;
}

const FeedbackOverlay: React.FC<FeedbackOverlayProps> = ({ feedback, tones, targetWordLength, skipAnimations, compact }) => {
  // Gray letters flash briefly then fade to '?' after a delay
  const [grayFaded, setGrayFaded] = useState(false);
  const unknown = useClassroomBoard() ? CLUE_UNKNOWN_CLASSROOM : CLUE_UNKNOWN;

  useEffect(() => {
    const timer = setTimeout(() => setGrayFaded(true), GRAY_LETTER_FADE_DELAY);
    return () => clearTimeout(timer);
  }, []);

  // Normalize feedback to match target word length
  const normalizedFeedback = normalizeToTargetLength(feedback, targetWordLength);
  const wordLength = normalizedFeedback.length;
  const sizeClass = tileSizeClass(wordLength, compact);

  return (
    <AdaptiveMotion.div
      key="feedback-overlay"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="flex justify-center flex-nowrap gap-1.5 sm:gap-2.5"
    >
      {normalizedFeedback.map((letterFb, idx) => {
        const tone: OverlayTone = letterFb.letter === '?' ? 'gray' : tones[idx] ?? letterFb.feedback;
        const isClue = tone !== 'gray';
        const isGray = !isClue;
        const showGrayLetter = isGray && !grayFaded;
        return (
          <AdaptiveMotion.div
            key={`fb-${idx}-${letterFb.letter}`}
            data-testid={`fb-box-${idx}`}
            data-tone={tone}
            initial={skipAnimations ? { opacity: 0 } : { rotateX: 90, opacity: 0 }}
            animate={skipAnimations ? { opacity: 1 } : { rotateX: 0, opacity: 1 }}
            transition={skipAnimations ? {
              delay: idx * 0.03,
              duration: 0.15
            } : {
              delay: idx * 0.1,
              type: "spring",
              stiffness: 300,
              damping: 20
            }}
            className={cn(
              "flex items-center justify-center border-2 rounded-neo font-bold transition-colors duration-500",
              sizeClass,
              tone === 'green' && CLUE_GREEN,
              tone === 'yellow' && CLUE_YELLOW,
              tone === 'placed' && CLUE_PLACED,
              tone === 'present' && CLUE_PRESENT,
              isGray && showGrayLetter && "bg-slate-500 border-neo-black text-neo-white",
              isGray && !showGrayLetter && unknown
            )}
          >
            {isClue ? letterFb.letter : (showGrayLetter ? letterFb.letter : '?')}
          </AdaptiveMotion.div>
        );
      })}
    </AdaptiveMotion.div>
  );
};

interface HintBoxesProps {
  slots: (ClueSlot | null)[];
  compact?: boolean;
  /** What each box showed when the row last settled; the row remounts after every guess. */
  settled: string[];
  onSettled: (shown: string[]) => void;
  calm: boolean;
}

const HintBoxes: React.FC<HintBoxesProps> = ({ slots, compact, settled, onSettled, calm }) => {
  const unknown = useClassroomBoard() ? CLUE_UNKNOWN_CLASSROOM : CLUE_UNKNOWN;
  const sizeClass = tileSizeClass(slots.length, compact);
  const boxes = slots.map((slot) => ({ char: slot?.letter ?? '?', type: slot?.kind ?? null }));
  const shownKey = boxes.map((b) => b.char).join('\u0000');
  useEffect(() => {
    onSettled(shownKey.split('\u0000'));
  }, [shownKey, onSettled]);

  // The row as it stood before the latest change: the last settle when this row mounted, then the
  // previous render's row. Comparing with the settle that follows a mount would undo every pop.
  const [track, setTrack] = useState({ key: shownKey, before: settled });
  if (track.key !== shownKey) setTrack({ key: shownKey, before: track.key.split('\u0000') });
  const before = track.before;
  const first = before.length === 0;
  const unlocked = first ? '' : boxes.flatMap((b, i) => (b.type === 'green' && before[i] !== b.char ? [i] : [])).join(',');
  const { playHintRevealSound } = useSoundEffects();
  useEffect(() => {
    if (!unlocked) return;
    playHintRevealSound?.();
    hapticClueRevealed(unlocked.split(',').length);
  }, [unlocked, playHintRevealSound]);
  return (
    <AdaptiveMotion.div
      key="hint-boxes"
      initial={first ? { opacity: 0, scale: 0.9 } : false}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="flex justify-center flex-nowrap gap-1.5 sm:gap-2.5"
    >
      {boxes.map(({ char, type }, idx) => {
        const landed = !first && before[idx] !== char;
        return (
          <AdaptiveMotion.div
            key={`hint-${idx}-${char}`}
            data-testid={`clue-box-${idx}`}
            data-state={type ?? 'unknown'}
            initial={
              first ? { scale: 0, opacity: 0 }
                : !landed ? false
                  : calm ? { opacity: 0 }
                    : type === 'green' ? { y: -28, scale: 1.5, rotateX: -90, opacity: 0 }
                      : { y: -22, scale: 1.35, opacity: 0 }
            }
            animate={{ y: 0, scale: 1, rotateX: 0, opacity: 1 }}
            transition={first ? { delay: idx * 0.03, type: "spring", stiffness: 300 } : { type: "spring", stiffness: 520, damping: 15 }}
            className={cn(
              "relative flex items-center justify-center border-2 rounded-neo font-bold",
              sizeClass,
              type === 'green' ? CLUE_GREEN : type === 'yellow' ? CLUE_YELLOW : unknown,
            )}
          >
            {char}
            {!calm && type === 'green' && landed && (
              <span
                data-testid={`clue-burst-${idx}`}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-neo border-[3px] border-neo-lime text-neo-lime opacity-0 animate-[glow-ring-expand_0.7s_ease-out] motion-reduce:hidden"
              />
            )}
          </AdaptiveMotion.div>
        );
      })}
    </AdaptiveMotion.div>
  );
};
