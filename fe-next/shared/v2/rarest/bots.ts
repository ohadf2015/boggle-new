import type { Look, V2Lang } from '../types';
import type { Crowd } from './crowd';

/** Bots are opponents with a character, and the screens always label them as bots. */
export interface Persona {
  name: Record<V2Lang, string>;
  look: Look;
  /** 0 says what everybody says, 1 hunts for words nobody thinks of. */
  skill: number;
  /** Typical seconds before the answer goes in. */
  pace: number;
  /** How often it finds nothing in time. */
  blank: number;
  /** How restless it is in the lobby, 0 to 1. */
  lively: number;
}

export const PERSONAS: readonly Persona[] = [
  { name: { en: 'Pip', he: 'פיפ' }, look: { color: 1, hat: 1 }, skill: 0.25, pace: 7, blank: 0.03, lively: 0.9 },
  { name: { en: 'Momo', he: 'מומו' }, look: { color: 2, hat: 2 }, skill: 0.55, pace: 12, blank: 0.05, lively: 0.4 },
  { name: { en: 'Zuzu', he: 'זוזו' }, look: { color: 3, hat: 3 }, skill: 0.75, pace: 18, blank: 0.12, lively: 0.65 },
  { name: { en: 'Taki', he: 'טאקי' }, look: { color: 4, hat: 4 }, skill: 0.4, pace: 5, blank: 0.02, lively: 1 },
  { name: { en: 'Luli', he: 'לולי' }, look: { color: 5, hat: 5 }, skill: 0.7, pace: 15, blank: 0.06, lively: 0.3 },
  { name: { en: 'Boba', he: 'בובה' }, look: { color: 6, hat: 6 }, skill: 0.5, pace: 10, blank: 0.08, lively: 0.7 },
  { name: { en: 'Nunu', he: 'נונו' }, look: { color: 7, hat: 7 }, skill: 0.85, pace: 20, blank: 0.18, lively: 0.5 },
];

export interface BotPlan {
  /** Normalised answer; empty when it blanks. */
  word: string;
  /** Moments (ms into the round) with the number of letters typed by then. */
  typing: { at: number; n: number }[];
  /** When the answer goes in, ms into the round. */
  lockAt: number;
}

/** What one bot does this round. It only ever says words the crowd list holds. */
export function planBot(p: Persona, crowd: Crowd, roundMs: number, rng: () => number): BotPlan {
  if (rng() < p.blank || crowd.ranked.length === 0) return { word: '', typing: [], lockAt: Infinity };
  // Skill turns the weights around: from "what most people say" to "what few people say".
  const power = 1.15 - 2 * p.skill;
  const pool = crowd.ranked.filter((e) => e.word.length <= 12);
  const weights = pool.map((e) => e.n ** power);
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < pool.length - 1 && (r -= weights[i]) > 0) i++;
  const word = pool[i].word;

  const think = Math.max(1500, p.pace * 1000 * (0.55 + rng() * 0.9) - word.length * 260);
  const typing: BotPlan['typing'] = [];
  let at = think;
  // Now and then it starts on another idea and wipes it.
  if (rng() < 0.3) {
    const false_ = 2 + Math.floor(rng() * 3);
    for (let n = 1; n <= false_; n++) typing.push({ at: (at += 170 + rng() * 160), n });
    typing.push({ at: (at += 700 + rng() * 900), n: 0 });
  }
  for (let n = 1; n <= word.length; n++) typing.push({ at: (at += 140 + rng() * 210), n });
  const lockAt = Math.min(at + 350 + rng() * 900, roundMs - 900 - rng() * 1500);
  return { word, typing: typing.filter((t) => t.at < lockAt), lockAt };
}
