/** Words a signed-out player has found, kept on their device. Signed-in players' own words are stored nowhere. */

const GUEST_WORDS_KEY = 'quick_play_guest_words';

/** Every word this guest has collected. */
export function getGuestWords(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(GUEST_WORDS_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter((w) => typeof w === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Save guest's collected words to localStorage. Deduplicates on write.
 */
export function saveGuestWords(words: string[]): void {
  try {
    const deduplicated = Array.from(new Set(words.map(w => w.toLowerCase())));
    localStorage.setItem(GUEST_WORDS_KEY, JSON.stringify(deduplicated));
  } catch {
    // localStorage may be unavailable; silently fail rather than crashing.
  }
}

/**
 * Merge new words into guest collection, deduplicating.
 * Returns the merged collection.
 */
export function mergeGuestWords(newWords: string[]): string[] {
  const existing = getGuestWords();
  const allWords = [...existing, ...newWords];
  const deduplicated = Array.from(new Set(allWords.map(w => w.toLowerCase())));
  saveGuestWords(deduplicated);
  return deduplicated;
}

/**
 * Identify words from this round that are new to the player's collection.
 * Case-insensitive comparison.
 */
export function getNewWordsFromRound(
  roundWords: string[],
  allCollectedWords: string[]
): string[] {
  const collectedLower = new Set(allCollectedWords.map(w => w.toLowerCase()));
  return roundWords.filter(word => !collectedLower.has(word.toLowerCase()));
}

/** Merges the round into the guest's collection. `new` keeps the round's own casing. */
export function collectGuestWords(roundWords: Array<{ word: string }>): { new: string[]; total: number } {
  // Read before merging, or nothing would look new.
  const fresh = getNewWordsFromRound(roundWords.map((w) => w.word), getGuestWords());
  return { new: fresh, total: mergeGuestWords(roundWords.map((w) => w.word)).length };
}
