import type { LastGamePlayer } from '@/lib/supabase/analyticsLastGame';
import { isEmailPrefixName, resolveDisplayName } from '@/lib/displayName';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';

export type CertificateSet = 'podium' | 'class';

export type CertificateAward =
  | 'champion'
  | 'runnerUp'
  | 'third'
  | 'mostImproved'
  | 'mostWords'
  | 'longestWord'
  | 'sharpshooter'
  | 'rareWord'
  | 'explorer';

export type CertificateStat =
  | { kind: 'score'; value: number }
  | { kind: 'words'; value: number }
  | { kind: 'word'; value: string }
  | { kind: 'accuracy'; value: number }
  | { kind: 'gain'; value: number }
  | { kind: 'played' };

export interface Certificate {
  studentId: string;
  name: string;
  award: CertificateAward;
  stat: CertificateStat;
}

export interface BuildCertificatesInput {
  players: LastGamePlayer[];
  /** The class's previous game, for Most Improved. */
  previousPlayers?: LastGamePlayer[];
  set: CertificateSet;
  fallbackName: string;
}

const PODIUM_AWARDS: Record<number, CertificateAward> = { 1: 'champion', 2: 'runnerUp', 3: 'third' };
const MIN_GAIN = 10;
const SHARP_MIN_OFFERED = 3;
const SHARP_MIN_ACCURACY = 80;

const letters = (word: string) => [...word].length;
const offered = (p: LastGamePlayer) => p.lessonWordsFound.length + p.lessonWordsMissed.length;
const longestOf = (words: string[]) =>
  [...words].sort((a, b) => letters(b) - letters(a) || a.localeCompare(b))[0];

interface Superlative {
  award: CertificateAward;
  /** The measure, or null when this student has none. */
  measure: (p: LastGamePlayer) => number | null;
  stat: (p: LastGamePlayer, measure: number) => CertificateStat;
}

/**
 * Printable award certificates for one class game.
 *
 * Podium: competition rank by score (a tie shares the rank), ranks 1-3, scores above zero.
 * Class: the podium, then every other student gets one award. A superlative ("Most Words",
 * "Longest Word") only goes to a student who truly holds the class record; when a podium
 * student holds it, nobody else is told they do. Whoever is left is a Word Explorer with
 * their own number.
 */
export function buildCertificates({ players, previousPlayers, set, fallbackName }: BuildCertificatesInput): Certificate[] {
  const ranked = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const nameOf = (p: LastGamePlayer) => resolveDisplayName([isEmailPrefixName(p.name) ? null : p.name], fallbackName);
  const certs = new Map<string, Certificate>();
  const give = (p: LastGamePlayer, award: CertificateAward, stat: CertificateStat) => {
    if (!certs.has(p.studentId)) certs.set(p.studentId, { studentId: p.studentId, name: nameOf(p), award, stat });
  };

  for (const p of ranked) {
    const rank = 1 + ranked.filter((o) => o.score > p.score).length;
    if (p.score > 0 && rank <= FREE_TIER_LIMITS.certificates) give(p, PODIUM_AWARDS[rank], { kind: 'score', value: p.score });
  }
  if (set === 'podium') return [...certs.values()];

  const previousAccuracy = new Map((previousPlayers ?? []).map((p) => [p.studentId, p.accuracyPct]));
  const finders = new Map<string, number>();
  for (const p of players) for (const w of new Set(p.lessonWordsFound)) finders.set(w, (finders.get(w) ?? 0) + 1);

  const superlatives: Superlative[] = [
    {
      award: 'mostImproved',
      measure: (p) => {
        const before = previousAccuracy.get(p.studentId);
        if (before == null || p.accuracyPct == null) return null;
        const gain = p.accuracyPct - before;
        return gain >= MIN_GAIN ? gain : null;
      },
      stat: (_p, gain) => ({ kind: 'gain', value: gain }),
    },
    {
      award: 'mostWords',
      measure: (p) => (p.lessonWordsFound.length > 0 ? p.lessonWordsFound.length : null),
      stat: (_p, n) => ({ kind: 'words', value: n }),
    },
    {
      award: 'longestWord',
      measure: (p) => (p.lessonWordsFound.length > 0 ? letters(longestOf(p.lessonWordsFound)) : null),
      stat: (p) => ({ kind: 'word', value: longestOf(p.lessonWordsFound) }),
    },
    {
      award: 'sharpshooter',
      measure: (p) => (p.accuracyPct != null && offered(p) >= SHARP_MIN_OFFERED && p.accuracyPct >= SHARP_MIN_ACCURACY ? p.accuracyPct : null),
      stat: (_p, pct) => ({ kind: 'accuracy', value: pct }),
    },
  ];

  for (const { award, measure, stat } of superlatives) {
    const measured = ranked.flatMap((p) => {
      const m = measure(p);
      return m === null ? [] : [{ p, m }];
    });
    const best = Math.max(...measured.map((x) => x.m));
    for (const { p, m } of measured) if (m === best) give(p, award, stat(p, m));
  }

  for (const p of ranked) {
    const own = p.lessonWordsFound.filter((w) => finders.get(w) === 1);
    if (own.length > 0 && players.length > 1) give(p, 'rareWord', { kind: 'word', value: longestOf(own) });
  }

  for (const p of ranked) {
    const found = p.lessonWordsFound.length;
    give(p, 'explorer', found > 0 ? { kind: 'words', value: found } : p.score > 0 ? { kind: 'score', value: p.score } : { kind: 'played' });
  }

  return ranked.map((p) => certs.get(p.studentId)!).sort((a, b) => podiumOrder(a) - podiumOrder(b));
}

function podiumOrder(c: Certificate): number {
  return c.award === 'champion' ? 0 : c.award === 'runnerUp' ? 1 : c.award === 'third' ? 2 : 3;
}
