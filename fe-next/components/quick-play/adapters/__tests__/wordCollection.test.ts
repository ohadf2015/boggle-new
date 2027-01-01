/**
 * Word Collection: gather found words from quick rounds, track new words,
 * support guest persistence via localStorage.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getGuestWords, mergeGuestWords, saveGuestWords, getNewWordsFromRound, collectGuestWords } from '@/lib/quickPlay/wordCollection';

const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

describe('wordCollection', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
    vi.stubGlobal('localStorage', mockLocalStorage);
  });

  describe('guest word persistence', () => {
    it('saves guest words to localStorage', () => {
      const words = ['apple', 'banana', 'cherry'];
      saveGuestWords(words);
      expect(mockLocalStorage.getItem('quick_play_guest_words')).toBeDefined();
      const saved = JSON.parse(mockLocalStorage.getItem('quick_play_guest_words') ?? '[]');
      expect(saved).toContain('apple');
    });

    it('retrieves guest words from localStorage', () => {
      const words = ['apple', 'banana'];
      saveGuestWords(words);
      const retrieved = getGuestWords();
      expect(retrieved).toContain('apple');
    });

    it('starts over when the saved list is not a list', () => {
      mockLocalStorage.setItem('quick_play_guest_words', '{"a":1}');
      expect(collectGuestWords([{ word: 'apple' }])).toEqual({ new: ['apple'], total: 1 });
    });

    it('deduplicates on merge', () => {
      const stored = ['apple', 'banana'];
      const newWords = ['banana', 'cherry'];
      saveGuestWords(stored);
      const merged = mergeGuestWords(newWords);
      expect(merged).toHaveLength(3);
      expect(merged.filter(w => w === 'banana')).toHaveLength(1);
    });
  });

  describe('guest word progress', () => {
    it('reports only the words the guest did not have yet', () => {
      saveGuestWords(['apple']);
      expect(collectGuestWords([{ word: 'apple' }, { word: 'banana' }])).toEqual({ new: ['banana'], total: 2 });
    });

    it('tracks collection across rounds: same word not reported new twice', () => {
      mockLocalStorage.clear();

      // Round 1: find "apple" + "banana"
      const round1 = [
        { word: 'apple', score: 10 },
        { word: 'banana', score: 15 },
      ];
      const progress1 = collectGuestWords(round1);
      expect(progress1.new).toHaveLength(2);
      expect(progress1.total).toBe(2);

      // Round 2: find "apple" again (should NOT be new)
      const round2 = [
        { word: 'apple', score: 10 },
        { word: 'cherry', score: 20 },
      ];
      const progress2 = collectGuestWords(round2);

      // CRITICAL: apple was in round 2 but is NOT new
      expect(progress2.new).not.toContain('apple');
      expect(progress2.new).toContain('cherry');
      expect(progress2.total).toBe(3);
    });

    it('preserves original casing from round in new words', () => {
      mockLocalStorage.clear();

      const roundWords = [
        { word: 'Apple', score: 10 },    // Capital A (original casing from round)
        { word: 'BANANA', score: 15 },   // All caps (original casing from round)
      ];
      const progress = collectGuestWords(roundWords);

      // new words should have original casing from the round, not lowercased
      expect(progress.new).toContain('Apple');
      expect(progress.new).toContain('BANANA');
      expect(progress.new).not.toContain('apple');
      expect(progress.new).not.toContain('banana');
    });
  });

  describe('new word detection', () => {
    it('identifies words new to a player', () => {
      const allCollected = ['apple', 'banana'];
      const roundWords = ['apple', 'banana', 'cherry', 'date'];
      const newWords = getNewWordsFromRound(roundWords, allCollected);
      expect(newWords).toEqual(['cherry', 'date']);
    });

    it('handles empty collection', () => {
      const roundWords = ['apple', 'banana'];
      const newWords = getNewWordsFromRound(roundWords, []);
      expect(newWords).toEqual(['apple', 'banana']);
    });

    it('handles case-insensitive comparison', () => {
      const allCollected = ['APPLE', 'Banana'];
      const roundWords = ['apple', 'banana', 'cherry'];
      const newWords = getNewWordsFromRound(roundWords, allCollected);
      expect(newWords).toEqual(['cherry']);
    });
  });
});
