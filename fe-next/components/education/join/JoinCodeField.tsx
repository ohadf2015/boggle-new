'use client';

import React, { useCallback, useLayoutEffect, useRef } from 'react';
import { ClipboardPaste } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PressSurface } from '@/components/motion/PressSurface';
import { useLanguage } from '@/contexts/LanguageContext';
import { foldJoinCode, joinCodeStripped } from '@/lib/education/joinCodeInput';
import { extractJoinCode } from './joinCodeFromLink';
import { JOIN_CODE_INPUT_ATTR, forgetTypedJoinCode, takeTypedJoinCode } from '@/lib/education/joinCodeCapture';

export const JOIN_CODE_LENGTH = 6;

/** Uppercase, drop everything that is not a code character, cap at six. */
export function sanitizeJoinCode(raw: string): string {
  return foldJoinCode(raw).replace(/[^A-Z0-9]/g, '').slice(0, JOIN_CODE_LENGTH);
}

export function joinCodeOverflows(raw: string): boolean {
  return foldJoinCode(raw).replace(/[^A-Z0-9]/g, '').length > JOIN_CODE_LENGTH;
}

interface JoinCodeFieldProps {
  value: string;
  onChange: (next: string) => void;
  /** Accessible name — the visible headline is decorative-large, not a label. */
  label: string;
  describedBy?: string;
  invalid?: boolean;
  autoFocus?: boolean;
  onComplete?: (code: string) => void;
  /** Called when user clicks paste button. */
  onPaste?: () => void;
  /** A paste longer than a code: `maxLength` would cut it silently. */
  onOverflow?: () => void;
  /** Whether the last keystroke lost characters no keyboard layout maps. */
  onStripped?: (stripped: boolean) => void;
  /** The tiles pop in a wave: the code was accepted and the step is about to move. */
  wave?: boolean;
}

/**
 * Six enormous cells, driven by ONE real input.
 *
 * Six separate inputs is the usual way to build this and it is a trap on a
 * phone: every mobile keyboard, autofill, and long-press-paste has to be
 * fought per box, and backspace across a boundary is a bug generator. A single
 * transparent input stretched over six painted cells gets paste, IME, hardware
 * keyboards and the software caret for free — the "auto-advance" is simply the
 * highlight following `value.length`, so it can never desynchronise from the
 * value the way focus-juggling does.
 *
 * `dir="ltr"` is pinned on the cell strip, not just the input. A join code is
 * Latin alphanumerics in every one of our six locales, and a flex row inside
 * an RTL page lays its children out right-to-left — which would render the
 * code backwards for a Hebrew student while the value underneath was correct.
 */
export function JoinCodeField({
  value,
  onChange,
  label,
  describedBy,
  invalid = false,
  autoFocus = false,
  onComplete,
  onPaste,
  onOverflow,
  onStripped,
  wave = false,
}: JoinCodeFieldProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const cells = Array.from({ length: JOIN_CODE_LENGTH }, (_, i) => value[i] ?? '');
  const activeIndex = Math.min(value.length, JOIN_CODE_LENGTH - 1);

  const applyTyped = useCallback(
    (raw: string) => {
      const linked = extractJoinCode(raw);
      if (value.length === JOIN_CODE_LENGTH && joinCodeOverflows(raw) && !linked) return;
      const next = linked ?? sanitizeJoinCode(raw);
      onStripped?.(joinCodeStripped(raw));
      onChange(next);
      // Fires on the sixth character AND on a six-character paste, so the two
      // ways in behave identically (recurring pitfall class 3).
      if (next.length === JOIN_CODE_LENGTH && next !== value) onComplete?.(next);
    },
    [value, onChange, onComplete, onStripped]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      forgetTypedJoinCode();
      applyTyped(e.target.value);
    },
    [applyTyped]
  );

  // A code typed into the server markup lives only in the DOM until React adopts it.
  // While hydrating, React keeps whatever the input already holds and records it as
  // the current value, so no change event ever fires for it: the cells stay blank and
  // the step never moves, however long the student waits. On a slow phone a student
  // can type all six characters before the page has loaded (the phone post-deploy
  // smoke on /en/join failed this way on Dec 11 and Dec 12). Layout effect, so it
  // runs before any re-render can write the empty controlled value over the DOM.
  //
  // The DOM is not always enough: React may replace the server field with an empty one
  // (client-rendering after a hydration mismatch), and a keystroke while the page script
  // is still loading reaches no handler. The inline capture script kept that typing.
  useLayoutEffect(() => {
    const captured = takeTypedJoinCode();
    const typed = inputRef.current?.value || captured;
    if (typed && typed !== value) applyTyped(typed);
    // Mount only: after hydration every keystroke reaches onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A paste longer than a code is refused out loud instead of being cut to six.
  const handleNativePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      forgetTypedJoinCode();
      const raw = e.clipboardData.getData('text');
      const linked = extractJoinCode(raw);
      if (linked) {
        e.preventDefault();
        onChange(linked);
        onComplete?.(linked);
        return;
      }
      if (joinCodeOverflows(raw)) {
        if (!onOverflow) return;
        e.preventDefault();
        onOverflow();
        return;
      }
      const cleaned = sanitizeJoinCode(raw);
      if (cleaned.length !== JOIN_CODE_LENGTH) return;
      e.preventDefault();
      onChange(cleaned);
      onComplete?.(cleaned);
    },
    [onOverflow, onChange, onComplete]
  );

  // A full field swallows every keystroke (`maxLength`) behind an invisible
  // caret, so a refused code looked untypeable. Select it all on focus/tap:
  // the next key replaces it and backspace clears it.
  const selectFullCode = useCallback((e: React.SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    if (el.value.length >= JOIN_CODE_LENGTH) el.setSelectionRange(0, el.value.length);
  }, []);

  return (
    <div
      // The code itself is direction-neutral data. Pin it.
      dir="ltr"
      className="group relative w-full select-none"
    >
      <div data-testid="join-code-card" className="edu-card flex items-center gap-2 p-2.5 lg:gap-3 lg:p-3">
        <div className="@container relative flex-1">
          <div data-testid="join-code-cells" className={cn('grid grid-cols-6 gap-[clamp(0.25rem,2cqi,0.75rem)]', invalid && 'motion-safe:animate-neo-shake')}>
            {cells.map((char, i) => {
              const filled = char !== '';
              const isActive = !invalid && i === activeIndex && value.length < JOIN_CODE_LENGTH;
              return (
                <div
                  key={i}
                  aria-hidden="true"
                  data-testid="join-code-cell"
                  className={cn(
                    'flex aspect-[4/5] items-center justify-center rounded-neo border-3 font-neo-display text-[clamp(1.5rem,11cqi,4.5rem)] font-black leading-none transition-colors duration-100',
                    invalid
                      ? 'border-neo-black bg-neo-red text-neo-white shadow-edu-lip-sm'
                      : filled
                        ? 'border-neo-black bg-edu-tile text-neo-black shadow-edu-lip-sm'
                        : 'border-edu-line bg-edu-tile text-edu-ink/30 shadow-edu-lip-sm',
                    isActive && 'group-focus-within:border-neo-black group-focus-within:bg-neo-cyan group-focus-within:text-neo-navy'
                  )}
                >
                  {filled ? (
                    <span
                      key={wave ? 'wave' : 'rest'}
                      style={wave ? { animationDelay: `${i * 45}ms`, animationFillMode: 'both' } : undefined}
                      className="motion-safe:animate-neo-pop"
                    >
                      {char}
                    </span>
                  ) : isActive ? (
                    <span className="hidden h-[45%] w-1.5 rounded-full bg-edu-surface group-focus-within:block motion-safe:animate-pulse" />
                  ) : null}
                </div>
              );
            })}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleChange}
            onPaste={handleNativePaste}
            onFocus={selectFullCode}
            onClick={selectFullCode}
            aria-label={label}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            inputMode="text"
            enterKeyHint="next"
            // `one-time-code` would summon the iOS SMS-autofill bar over a code that
            // never arrives by SMS.
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus={autoFocus}
            data-testid="join-code-input"
            {...{ [JOIN_CODE_INPUT_ATTR]: '' }}
            // Transparent, but a real focusable input covering the cells: the
            // software keyboard, the caret and long-press-paste all belong to it.
            className="absolute inset-0 h-full w-full cursor-pointer rounded-neo bg-transparent text-center font-neo-display text-3xl tracking-[0.6em] text-transparent caret-transparent selection:bg-transparent outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-neo-cyan"
          />
        </div>

        {onPaste && (
          <PressSurface
            lip={2}
            onClick={onPaste}
            className="flex size-12 shrink-0 items-center justify-center rounded-neo border-3 border-neo-black bg-neo-cyan text-neo-black shadow-neo-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-neo-cyan lg:size-14"
            aria-label={t('joinView.pasteCode')}
            title={t('joinView.pasteCode')}
          >
            <ClipboardPaste aria-hidden="true" className="size-6" />
          </PressSurface>
        )}
      </div>
    </div>
  );
}

export default JoinCodeField;
