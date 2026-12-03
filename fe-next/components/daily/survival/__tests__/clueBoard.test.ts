import { describe, it, expect } from 'vitest';
import { getLetterFeedback } from '@/utils/wordHuntFeedback';
import type { Language } from '@/types';
import { deriveClueBoard, newClueInfo, type ClueAttempt } from '../clueBoard';

const attempt = (word: string, target: string, isDiscovery = true, language?: Language): ClueAttempt => ({
  word,
  feedback: getLetterFeedback(word, target, language),
  isDiscovery,
});

const slots = (b: ReturnType<typeof deriveClueBoard>) => b.slots.map((s) => (s ? `${s.letter}${s.kind === 'green' ? '' : '?'}` : '_')).join('');
const wrong = (b: ReturnType<typeof deriveClueBoard>) => b.wrongSpot.map((w) => `${w.letter}${w.count > 1 ? w.count : ''}`).join(',');

describe('deriveClueBoard', () => {
  const cases: Array<{ name: string; target: string; words: string[]; language?: Language; revealed?: number[]; starter?: string[]; slots: string; wrong: string; absent?: string }> = [
    { name: 'a found letter is not listed again when a later word has it elsewhere', target: 'POSTER', words: ['POST', 'LOT'], slots: 'POST__', wrong: '', absent: 'L' },
    { name: 'a letter seen in the wrong spot moves out of the list once it turns green', target: 'POSTER', words: ['TOP', 'POST'], slots: 'POST__', wrong: '' },
    { name: 'two wrong-spot sightings of one letter count once and mark one slot', target: 'POSTER', words: ['TAP', 'ATE'], slots: '_T?E?___', wrong: 'E,P,T', absent: 'A' },
    { name: 'a doubled letter stays listed until both are found', target: 'LETTER', words: ['TOT', 'LET'], slots: 'LET___', wrong: 'T', absent: 'O' },
    { name: 'wrong-spot count never exceeds what is still hidden', target: 'LETTER', words: ['TOTE', 'LETT'], slots: 'LETT__', wrong: '' },
    { name: 'a surplus copy of a present letter is not called absent', target: 'POSTER', words: ['POOP'], slots: 'PO____', wrong: '', absent: '' },
    { name: 'a longer word reveals presence but never positions', target: 'CAT', words: ['CATS'], slots: '___', wrong: 'A,C,T', absent: 'S' },
    { name: 'a hint-revealed letter counts as found', target: 'POSTER', words: ['TOP'], revealed: [3], slots: '_OP?T__', wrong: 'P' },
    { name: 'a starter letter counts as found', target: 'POSTER', words: ['SPOT'], starter: ['P', '_', '_', '_', '_', '_'], slots: 'P_O?T__', wrong: 'O,S' },
    { name: 'Hebrew final and regular forms are one letter', target: 'שלום', language: 'he', words: ['מים'], slots: 'מ?___', wrong: 'מ', absent: 'י' },
    { name: 'Spanish accents fold onto the plain vowel', target: 'CAFÉ', language: 'es', words: ['FE'], slots: 'F?E?__', wrong: 'E,F' },
    { name: 'repeated target-length guesses do not duplicate entries', target: 'POSTER', words: ['TOPERS', 'TOPERS'], slots: 'T?OP?E?R?S?', wrong: 'E,P,R,S,T' },
  ];

  it.each(cases)('$name', ({ target, words, language, revealed, starter, slots: s, wrong: w, absent }) => {
    const attempts = words.map((word) => attempt(word, target, word.length !== target.length, language));
    const board = deriveClueBoard({ target, language, attempts, revealed, starter });
    expect(slots(board)).toBe(s);
    expect(wrong(board)).toBe(w);
    if (absent !== undefined) expect(board.absent.join(',')).toBe(absent);
    for (const { letter } of board.wrongSpot) expect(board.absent).not.toContain(letter);
  });

  it('reads attempts saved before this change (no isDiscovery flag, lower-case letters)', () => {
    const saved = [{ word: 'top', feedback: getLetterFeedback('top', 'poster').map((f) => ({ ...f, letter: f.letter.toLowerCase() })) }];
    const board = deriveClueBoard({ target: 'POSTER', attempts: saved });
    expect(slots(board)).toBe('T?OP?___');
    expect(wrong(board)).toBe('P,T');
  });

  it('works when the target is hidden (multiplayer), inferring counts from feedback', () => {
    const board = deriveClueBoard({ target: '??????', attempts: [attempt('TOP', 'POSTER')] });
    expect(slots(board)).toBe('T?OP?___');
    expect(wrong(board)).toBe('P,T');
  });
});

describe('newClueInfo', () => {
  it('names only what the latest word added: a green already known is not new', () => {
    const before = deriveClueBoard({ target: 'POSTER', attempts: [attempt('POST', 'POSTER')] });
    const after = deriveClueBoard({ target: 'POSTER', attempts: [attempt('POST', 'POSTER'), attempt('POSE', 'POSTER')] });
    expect(newClueInfo(before, after)).toEqual({ greens: [], letters: ['E'] });
  });

  it('a hint that reveals a slot is new once', () => {
    const before = deriveClueBoard({ target: 'POSTER', attempts: [] });
    const after = deriveClueBoard({ target: 'POSTER', attempts: [], revealed: [2] });
    expect(newClueInfo(before, after)).toEqual({ greens: [2], letters: [] });
    expect(newClueInfo(after, after)).toEqual({ greens: [], letters: [] });
  });
});
