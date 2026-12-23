import type { Persona } from '../personas';
import type { Crowd } from './crowd';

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
