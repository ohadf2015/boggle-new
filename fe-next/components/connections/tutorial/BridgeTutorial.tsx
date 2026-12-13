'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { m, useAnimationControls } from 'framer-motion';
import { Check } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { useHideNavigation } from '@/contexts/NavigationContext';
import { checkGuess } from '@/lib/connections/gameLogic';
import { appendLetter, backspace, normalizeTypedChar } from '@/lib/connections/keyboard';
import { isTypingTarget } from '@/lib/dom/isTypingTarget';
import { applyHebrewFinalLetters } from '@/shared/utils/wordNormalization';
import { SPRING_PRESETS } from '@/lib/animation/presets';
import { cn } from '@/lib/utils';
import AnswerSlots from '../AnswerSlots';
import BridgeStage from '../BridgeStage';
import ConnectionsKeyboard from '../ConnectionsKeyboard';
import BridgeSubmitButton from '../BridgeSubmitButton';
import { BridgeSolveReveal } from '../BridgeSolveReveal';
import { useBridgeTyping } from '../useBridgeTyping';
import { tutorialExample, tutorialPuzzle } from './tutorialGate';
import { trackGrowthEvent } from '@/utils/growthTracking';

type Status = 'playing' | 'wrong' | 'correct';
const SHOW_ME_AFTER = 2;

/**
 * First-run Word Bridge lesson: one easy riddle played on the real slots and
 * keyboard, with the rules in three short steps that light up as they happen.
 */
export default function BridgeTutorial({ onDone }: { onDone: () => void }) {
  const { t, language } = useLanguage();
  const reduced = useReducedMotion();
  const sfx = useSoundEffects();
  const shake = useAnimationControls();
  const [puzzle] = useState(() => tutorialPuzzle(language));
  const [example] = useState(() => tutorialExample(language));
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<Status>('playing');
  const [misses, setMisses] = useState(0);
  const solved = status === 'correct';
  const isRTL = language === 'he';
  const setIsInGame = useHideNavigation();
  // Seen and solved: tells whether first-time players get through the lesson or leave on it.
  useEffect(() => {
    trackGrowthEvent('connections_tutorial_viewed', { gameMode: 'connections' });
  }, []);
  useEffect(() => {
    if (solved) trackGrowthEvent('connections_tutorial_completed', { gameMode: 'connections', misses });
    // Once per solve; the miss count is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);
  useEffect(() => {
    setIsInGame(true);
    return () => setIsInGame(false);
  }, [setIsInGame]);

  const submit = useCallback(() => {
    if (solved || input.trim().length === 0) return;
    if (checkGuess(input, puzzle).correct) {
      setStatus('correct');
      sfx.playMatchFoundSound?.();
      return;
    }
    setStatus('wrong');
    setMisses((n) => n + 1);
    sfx.playErrorSound?.();
    if (!reduced) void shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
  }, [input, puzzle, reduced, sfx, shake, solved]);

  const onInput = useCallback((value: string) => {
    setInput(value);
    if (value) setStatus((s) => (s === 'wrong' ? 'playing' : s));
  }, []);

  // Its own window listener stays off: the capture listener below must win over the game's.
  const typing = useBridgeTyping({
    input, answer: puzzle.bridge, locale: language, disabled: true, status, wrongAttempts: misses, onInputChange: onInput, onSubmit: submit,
  });

  const latest = useRef({ input, submit, onInput, slotCap: typing.slotCap, solved });
  latest.current = { input, submit, onInput, slotCap: typing.slotCap, solved };
  // Opened mid-game, the run stays mounted underneath; its keyboard listener must not see these keys.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      e.stopImmediatePropagation();
      const cur = latest.current;
      if (cur.solved || typing.needsIME) return;
      if (e.key === 'Enter') { e.preventDefault(); cur.submit(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); cur.onInput(backspace(cur.input)); return; }
      const letter = normalizeTypedChar(e.key, language);
      if (letter) cur.onInput(appendLetter(cur.input, letter, cur.slotCap));
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [language, typing.needsIME]);

  const showMe = () => {
    setInput(puzzle.bridge);
    setStatus('correct');
  };

  const steps = [
    { key: 'connections.tutorial.step1', on: !solved },
    { key: 'connections.tutorial.step2', on: !solved },
    { key: 'connections.tutorial.step3', on: solved },
  ];
  const slotsValue = solved ? puzzle.bridge.replace(/[^\p{L}\p{N}]/gu, '') : isRTL ? applyHebrewFinalLetters(input) : input;

  return (
    <section
      data-testid="bridge-tutorial"
      dir={isRTL ? 'rtl' : 'ltr'}
      className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col gap-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-2 [@media(max-height:700px)]:gap-2"
    >
      <header className="flex items-center justify-between gap-2 pe-12">
        <h1 className="font-neo-display text-2xl font-black text-neo-white">{t('daily.howToPlay')}</h1>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full border-2 border-neo-black bg-neo-navy-light px-3 py-1.5 text-xs font-black text-neo-cream shadow-hard-sm"
        >
          {t('tutorial.skip')}
        </button>
      </header>

      <ol className="flex flex-col gap-1.5">
        {steps.map((s, i) => (
          <li
            key={s.key}
            data-testid="tutorial-step"
            data-on={s.on}
            className={cn('flex items-center gap-2 font-neo-body text-sm font-bold', s.on ? 'text-neo-white' : 'text-neo-white/45')}
          >
            <span
              className={cn(
                'grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-neo-black text-xs font-black',
                i === 2 && solved ? 'bg-neo-lime text-neo-black' : s.on ? 'bg-neo-purple text-neo-white' : 'bg-neo-navy-light text-neo-white/60',
              )}
            >
              {i === 2 && solved ? <Check className="h-3.5 w-3.5" strokeWidth={3.5} aria-hidden="true" /> : i + 1}
            </span>
            {t(s.key)}
          </li>
        ))}
      </ol>

      {/* A solved example first: "type the hidden word" alone left new players guessing what counts. */}
      <div
        data-testid="tutorial-example"
        className="rounded-neo border-2 border-neo-black bg-neo-navy-light/70 px-3 py-2 shadow-hard-sm [@media(max-height:620px)]:hidden"
      >
        <p className="text-[11px] font-black uppercase tracking-wide text-neo-cream/70">{t('connections.tutorial.example')}</p>
        <p className="font-neo-display text-base font-black text-neo-white">
          {example.word1} <span aria-hidden="true">+</span>{' '}
          <span data-testid="tutorial-example-bridge" className="text-neo-lime">{example.bridge}</span>{' '}
          <span aria-hidden="true">+</span> {example.word2}
        </p>
        <p className="text-xs font-bold text-neo-white/80">
          {example.left} · {example.right}
        </p>
      </div>

      <m.div
        animate={shake}
        className={cn(
          'flex min-h-0 flex-1 flex-col rounded-neo border-neo-thick bg-neo-navy-light px-3 pb-3 pt-3 shadow-hard transition-colors duration-200',
          solved ? 'border-neo-lime' : status === 'wrong' ? 'border-neo-red' : 'border-neo-cream/40',
        )}
      >
        <div data-testid="tutorial-play-area" className="flex min-h-0 flex-1 flex-col overflow-y-clip">
          <div className="relative flex min-h-0 flex-1 flex-col justify-center-safe" style={{ containerType: 'size' }}>
            <BridgeStage word1={puzzle.word1} word2={puzzle.word2} isCorrect={solved} isGaveUp={false}>
              {typing.needsIME ? (
                <p className="min-h-[3rem] py-1 text-center font-neo-display text-3xl font-black leading-[3rem] text-neo-cream">
                  {solved ? puzzle.bridge : input || <span className="text-neo-cream/40">?</span>}
                </p>
              ) : (
                <AnswerSlots
                  value={slotsValue}
                  slotCount={typing.slotCap}
                  state={solved ? 'correct' : status === 'wrong' ? 'wrong' : 'idle'}
                  dir={isRTL ? 'rtl' : 'ltr'}
                  label={t('connections.placeholder')}
                />
              )}
            </BridgeStage>
          </div>

          <div className="mt-3 flex min-h-[2rem] items-center justify-center gap-3" aria-live="polite">
            {status === 'wrong' && <p className="text-sm font-bold text-neo-red">{t('connections.tutorial.tryAgain')}</p>}
            {!solved && misses >= SHOW_ME_AFTER && (
              <button
                type="button"
                data-testid="tutorial-show-me"
                onClick={showMe}
                className="text-sm font-black text-neo-cyan underline underline-offset-2"
              >
                {t('connections.tutorial.showMe')}
              </button>
            )}
            {solved && (
              <m.p
                data-testid="tutorial-solved"
                initial={reduced ? false : { scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={SPRING_PRESETS.bouncy}
                className="inline-flex items-center gap-2 font-neo-display text-xl font-black text-neo-lime"
              >
                {t('connections.correct')}
                <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
              </m.p>
            )}
          </div>

          {solved && <BridgeSolveReveal puzzle={puzzle} language={language} isCorrect />}
        </div>

        {!solved && (
          <div className="mt-2 shrink-0">
            {typing.needsIME ? (
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  lang={language}
                  autoComplete="off"
                  aria-label={t('connections.placeholder')}
                  value={input}
                  onChange={(e) => onInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit();
                  }}
                  placeholder={t('connections.placeholder')}
                  className="min-h-[3.25rem] w-full rounded-neo border-2 border-neo-cream/40 bg-neo-navy px-4 py-3 font-neo-display text-lg font-bold text-neo-white outline-none focus:border-neo-cyan"
                />
                <BridgeSubmitButton
                  label={t('connections.submit')}
                  onSubmit={submit}
                  disabled={input.trim().length === 0}
                />
              </div>
            ) : (
              <ConnectionsKeyboard
                rows={typing.keyboardRows}
                onLetter={typing.handleLetter}
                onBackspace={typing.handleBackspace}
                onSubmit={submit}
                backspaceLabel={t('connections.backspace')}
                clearHintLabel={t('common.holdToClear')}
                submitLabel={t('connections.submit')}
                canSubmit={input.trim().length > 0}
                disabled={false}
              />
            )}
          </div>
        )}
      </m.div>

      {solved && (
        <m.button
          type="button"
          data-testid="tutorial-start"
          onClick={onDone}
          initial={reduced ? false : { scale: 0.85, y: 8 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ ...SPRING_PRESETS.bouncy, delay: 0.35 }}
          className="shrink-0 rounded-neo border-3 border-neo-black bg-neo-lime px-5 py-3.5 font-neo-display text-lg font-black text-neo-black shadow-hard"
        >
          {t('connections.tutorial.start')}
        </m.button>
      )}
    </section>
  );
}
