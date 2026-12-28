export type WordVerdict = 'valid' | 'invalid' | 'unknown';

const CHECK_TIMEOUT_MS = 2000;

/** Next and the API share one process, so the word check is always on this port. */
function ownApiBase(): string {
  return `http://127.0.0.1:${process.env.PORT || '3001'}`;
}

async function check(word: string, language: string): Promise<WordVerdict> {
  try {
    const res = await fetch(`${ownApiBase()}/api/dictionary/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word: word.toLowerCase(), language }),
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return 'unknown';
    const data = (await res.json()) as { isValid?: boolean; source?: string };
    if (data.isValid === true) return 'valid';
    return data.source === 'not_loaded' || data.source === 'error' ? 'unknown' : 'invalid';
  } catch {
    return 'unknown';
  }
}

/**
 * Is this a word in English or in the page language? The word lists on every locale link English words,
 * so English goes first: the other dictionaries are only loaded for a word English does not have.
 * "unknown" means the check itself failed, never that the word is wrong.
 */
export async function wordVerdict(word: string, locale: string): Promise<WordVerdict> {
  const english = await check(word, 'en');
  if (english === 'valid' || locale === 'en') return english;
  const local = await check(word, locale);
  if (local === 'valid') return 'valid';
  return local === 'invalid' && english === 'invalid' ? 'invalid' : 'unknown';
}
