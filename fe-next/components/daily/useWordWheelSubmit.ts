import { useCallback, useRef, useState, type MutableRefObject } from 'react';
import { isValidWordWheelWord, type WordWheelPuzzle } from '@/utils/dailyChallenge/wordWheelGeneration';
import type { VerdictParams, WordVerdictReason } from '@/lib/wordVerdict/wordVerdict';

export type LetterClear = 'now' | 'later' | 'keep';
export type RejectKind = 'rule' | 'invalid' | 'found' | 'unknown';
/** true = a word, false = not a word, null = could not check right now. */
export type WordCheck = boolean | null;

interface BuiltLetter { letter: string; wheelIndex: number }
export interface WheelVerdict { reason: WordVerdictReason; params?: VerdictParams }

interface UseWordWheelSubmitArgs {
  puzzle: WordWheelPuzzle;
  builtLettersRef: MutableRefObject<BuiltLetter[]>;
  setBuiltLetters: (letters: BuiltLetter[]) => void;
  wordsFoundRef: MutableRefObject<string[]>;
  gameOverRef: MutableRefObject<boolean>;
  lastSubmitWasDragRef: MutableRefObject<boolean>;
  onValidateWord: (word: string) => Promise<WordCheck>;
  /** Synchronous dictionary answer: true/false when loaded, null when cold. */
  onQuickVerdict?: (word: string) => boolean | null;
  accept: (word: string, spelled: BuiltLetter[]) => void;
  reject: (verdict: WheelVerdict, clear: LetterClear, spelled: BuiltLetter[], kind: RejectKind) => void;
  /** The spelled letters are out for a network verdict. */
  hold?: (release: { indices: number[]; letters: string[] }) => void;
  /** That verdict came back. */
  drop?: () => void;
}

/**
 * Turns the word on the wheel into a verdict. A word the loaded dictionary knows scores at release, so
 * the score, the found list and the cleared trail all land in the same frame. Any other word rides as
 * `pendingWord` until the server answers: it alone knows the community words, so a miss here is not a refusal.
 */
export function useWordWheelSubmit({
  puzzle, builtLettersRef, setBuiltLetters, wordsFoundRef, gameOverRef, lastSubmitWasDragRef,
  onValidateWord, onQuickVerdict, accept, reject, hold, drop,
}: UseWordWheelSubmitArgs) {
  const [pendingWord, setPendingWord] = useState<string | null>(null);
  const inFlightRef = useRef<Set<string>>(new Set());

  const handleSubmit = useCallback(() => {
    const spelled = builtLettersRef.current;
    const word = spelled.map(bl => bl.letter).join('').toUpperCase();
    if (word.length === 0 || gameOverRef.current) return;
    if (inFlightRef.current.has(word)) return;
    const byDrag = lastSubmitWasDragRef.current;
    lastSubmitWasDragRef.current = false;
    const clear: LetterClear = byDrag ? 'now' : 'later';

    if (word.length < 3) return reject({ reason: 'too-short', params: { min: 3 } }, clear, spelled, 'rule');
    if (!word.includes(puzzle.centerLetter.toUpperCase())) {
      return reject({ reason: 'no-center', params: { letter: puzzle.centerLetter } }, clear, spelled, 'rule');
    }
    if (!isValidWordWheelWord(word, puzzle.centerLetter, puzzle.allLetters)) {
      return reject({ reason: 'bad-letters' }, clear, spelled, 'rule');
    }
    if (wordsFoundRef.current.includes(word)) return reject({ reason: 'already-found' }, 'now', spelled, 'found');

    const credit = (ok: WordCheck): WordCheck => {
      if (ok === true && !gameOverRef.current && !wordsFoundRef.current.includes(word)) accept(word, spelled);
      return ok;
    };
    const settle = () => { inFlightRef.current.delete(word); };
    const verdictFailed = (ok: WordCheck, clearFor: LetterClear) => {
      if (ok === true || gameOverRef.current) return;
      if (ok === null) reject({ reason: 'cant-check' }, 'keep', spelled, 'unknown');
      else reject({ reason: 'not-a-word' }, clearFor, spelled, 'invalid');
    };

    const quick = onQuickVerdict?.(word) ?? null;
    if (quick === true) return accept(word, spelled);
    inFlightRef.current.add(word);

    // Offline the loaded list is the best answer there is.
    const check = () => onValidateWord(word).catch(() => null).then((ok) => credit(ok ?? (quick === false ? false : null)));

    hold?.({ indices: spelled.map(bl => bl.wheelIndex), letters: spelled.map(bl => bl.letter) });
    setPendingWord(word);
    if (byDrag) {
      builtLettersRef.current = [];
      setBuiltLetters([]);
    }
    void check()
      .then((ok) => {
        // Letters tapped on during the check belong to the next word.
        const line = builtLettersRef.current;
        if (ok !== null && line.length > spelled.length && spelled.every((bl, i) => bl === line[i])) {
          builtLettersRef.current = line.slice(spelled.length);
          setBuiltLetters(builtLettersRef.current);
        }
        // Put an unchecked swipe back on the line so retrying is one tap.
        if (byDrag && ok === null && builtLettersRef.current.length === 0 && !gameOverRef.current) {
          builtLettersRef.current = spelled;
          setBuiltLetters(spelled);
        }
        verdictFailed(ok, byDrag ? 'keep' : clear);
      })
      .finally(() => {
        settle();
        drop?.();
        setPendingWord(cur => (cur === word ? null : cur));
      });
  }, [puzzle, builtLettersRef, setBuiltLetters, wordsFoundRef, gameOverRef, lastSubmitWasDragRef, onValidateWord, onQuickVerdict, accept, reject, hold, drop]);

  return { handleSubmit, pendingWord };
}
