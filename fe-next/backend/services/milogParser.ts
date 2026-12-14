/**
 * Milog page parser (pure, no IO).
 * Turns a milog.co.il search page into a verification result for one word.
 */

/**
 * Bump whenever parsing rules change. Cached Milog results are keyed by this
 * version, so a result produced by an older parser is never reused: the
 * Dec 13 fix kept reading 7-day-old results from the broken parser.
 */
export const MILOG_PARSER_VERSION = 2;

/**
 * Word type classification from Milog HTML
 */
export type MilogWordType =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'conjunction'
  | 'pronoun'
  | 'numeral'
  | 'interjection'
  | 'abbreviation'
  | 'proper_name'
  | 'unknown';

// Hebrew labels -> accepted word types (valid for gameplay)
const ACCEPTED_WORD_TYPES: Record<string, MilogWordType> = {
  'שם עצם': 'noun',
  'פועל': 'verb',
  'שם תואר': 'adjective',
  'תואר הפועל': 'adverb',
  'מילת יחס': 'preposition',
  'מילת חיבור': 'conjunction',
  'כינוי': 'pronoun',
  'שם מספר': 'numeral',
  'מילת קריאה': 'interjection',
};

// Hebrew labels -> rejected word types (not valid for gameplay)
const REJECTED_WORD_TYPES: Record<string, MilogWordType> = {
  'ראשי תיבות': 'abbreviation',
  'שם פרטי': 'proper_name',
};

const ACCEPTED_TYPE_VALUES = new Set(Object.values(ACCEPTED_WORD_TYPES));
const REJECTED_TYPE_VALUES = new Set(Object.values(REJECTED_WORD_TYPES));

/**
 * Result of verifying a word on milog.co.il
 */
export interface MilogVerificationResult {
  verified: boolean;
  status: 'verified' | 'not_found' | 'error' | 'rejected_type' | 'needs_review';
  definitionCount: number;
  url?: string;
  error?: string;
  wordType?: MilogWordType;
  wordTypeRaw?: string;
  rejectedReason?: string;
}

// All types sorted by label length descending (longer/more-specific labels match first)
// This prevents "פועל" matching before "תואר הפועל"
const ALL_TYPES_BY_LENGTH = [
  ...Object.entries(REJECTED_WORD_TYPES),
  ...Object.entries(ACCEPTED_WORD_TYPES),
].sort((a, b) => b[0].length - a[0].length);

/**
 * Extract word type from text surrounding a definition link.
 * Milog shows types like: "שָׁלוֹם - שם עצם, זכר"
 */
function extractWordType(text: string): { type: MilogWordType; raw: string } | null {
  for (const [label, type] of ALL_TYPES_BY_LENGTH) {
    if (text.includes(label)) return { type, raw: label };
  }
  return null;
}

// Niqqud, cantillation and maqaf (U+0591–U+05C7).
const HEBREW_MARKS = /[\u0591-\u05C7]/g;
const FINAL_TO_REGULAR: Record<string, string> = { 'ץ': 'צ', 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ' };

/**
 * Compare form for a Hebrew headword: no niqqud, finals folded to regular
 * letters (the game stores words with regular letters, e.g. "צינ" for "צין"),
 * letters only.
 */
export function milogCompareForm(text: string): string {
  return text
    .normalize('NFC')
    .replace(HEBREW_MARKS, '')
    .replace(/[ץךםןף]/g, (c) => FINAL_TO_REGULAR[c] ?? c)
    .replace(/[^\u05D0-\u05EA]/g, '');
}

/**
 * Does a Milog headword spell the word that was asked for?
 * Milog answers a search page for ANY input with entries for similar words
 * (e.g. "מע" lists "מעי"), so a definition only counts when its headword is
 * the queried word. Full (כתיב מלא) and defective spelling are both allowed
 * (הכל ↔ הַכּוֹל), but only for words of 3+ letters so short fragments can't
 * ride on a longer word.
 */
export function milogHeadwordMatches(headword: string, word: string): boolean {
  const h = milogCompareForm(headword);
  const w = milogCompareForm(word);
  if (!h || !w) return false;
  if (h === w) return true;
  const skeleton = (s: string) => s.replace(/[וי]/g, '');
  const hs = skeleton(h);
  const ws = skeleton(w);
  return hs.length >= 3 && hs === ws;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function htmlToText(fragment: string): string {
  return decodeEntities(fragment.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

export interface MilogEntry {
  headword: string;
  linkText: string;
  type: { type: MilogWordType; raw: string } | null;
}

/**
 * Read every definition entry (an <a> whose href points at /e_<id>) from a
 * Milog page. Tolerant of quote style, extra path after the id, and tags or
 * entities inside the link text. The part of speech sits in the link text
 * ("שָׁלוֹם - שם עצם, זכר"); if it isn't there, the text right after the link
 * (up to the next definition link) is checked.
 */
export function extractMilogEntries(html: string): MilogEntry[] {
  const entries: MilogEntry[] = [];
  const anchor = /<a\b[^>]*?\bhref\s*=\s*(["'])([^"']*?\/e_\d+[^"']*)\1[^>]*>([\s\S]*?)<\/a>/gi;
  const matches = [...html.matchAll(anchor)];
  matches.forEach((m, i) => {
    const linkText = htmlToText(m[3]);
    if (!linkText) return;
    const headword = linkText.split(/\s[-–־]\s/)[0].trim();
    let type = linkText.length > headword.length ? extractWordType(linkText.slice(headword.length)) : null;
    if (!type) {
      const afterStart = (m.index ?? 0) + m[0].length;
      const nextStart = i + 1 < matches.length ? (matches[i + 1].index ?? html.length) : html.length;
      const after = htmlToText(html.substring(afterStart, Math.min(nextStart, afterStart + 400)));
      type = extractWordType(after.slice(0, 60));
    }
    entries.push({ headword, linkText, type });
  });
  return entries;
}

/**
 * Parse milog.co.il HTML to determine if word has definitions.
 * Checks word type to reject abbreviations and proper names.
 */
// Minimum word length for gameplay (single letters have definitions on Milog but aren't game words)
const MIN_WORD_LENGTH = 2;

export function parseVerificationResult(html: string, word: string): MilogVerificationResult {
  if (!html) {
    return { verified: false, status: 'not_found', definitionCount: 0 };
  }

  // Reject words that are too short for gameplay
  if (word.length < MIN_WORD_LENGTH) {
    return {
      verified: false, status: 'rejected_type', definitionCount: 0,
      rejectedReason: `Word is too short for gameplay (minimum ${MIN_WORD_LENGTH} letters)`,
    };
  }

  // Only definitions of THIS word count. Milog lists similar words for any
  // search, so a page with links is not proof the word exists.
  const entries = extractMilogEntries(html).filter((e) => milogHeadwordMatches(e.headword, word));
  const definitionCount = entries.length;

  if (definitionCount === 0) {
    return { verified: false, status: 'not_found', definitionCount: 0 };
  }

  const encodedWord = encodeURIComponent(word);
  const url = `https://milog.co.il/${encodedWord}`;

  const foundTypes = entries.map((e) => e.type).filter((t): t is { type: MilogWordType; raw: string } => t !== null);
  const abbreviationEntry = foundTypes.find(t => t.type === 'abbreviation');
  const acceptedEntry = foundTypes.find(t => ACCEPTED_TYPE_VALUES.has(t.type));
  const rejectedEntry = foundTypes.find(t => REJECTED_TYPE_VALUES.has(t.type));

  // Strict on abbreviations: reject if ANY sense is an abbreviation, so an
  // abbreviation that also has a rare ordinary sense can't leak through.
  if (abbreviationEntry) {
    return {
      verified: false, status: 'rejected_type', definitionCount, url,
      wordType: abbreviationEntry.type, wordTypeRaw: abbreviationEntry.raw,
      rejectedReason: `Word type '${abbreviationEntry.type}' is not accepted for gameplay`,
    };
  }

  // A word with an ordinary sense (noun, verb, ...) is a real word even when
  // the same spelling is also a first name: שָׁלוֹם is a noun and a name.
  if (acceptedEntry) {
    return {
      verified: true, status: 'verified', definitionCount, url,
      wordType: acceptedEntry.type, wordTypeRaw: acceptedEntry.raw,
    };
  }

  // Only proper-name senses → not a game word.
  if (rejectedEntry) {
    return {
      verified: false, status: 'rejected_type', definitionCount, url,
      wordType: rejectedEntry.type, wordTypeRaw: rejectedEntry.raw,
      rejectedReason: `Word type '${rejectedEntry.type}' is not accepted for gameplay`,
    };
  }

  // Default-deny on unknown POS (audit H3): if the parser can't classify the
  // type but Milog has links, park for human review instead of permissively
  // promoting. Prevents abbreviation/proper-name leaks when Milog markup shifts.
  return {
    verified: false, status: 'needs_review', definitionCount, url, wordType: 'unknown',
    rejectedReason: 'word type could not be determined — needs human review',
  };
}
