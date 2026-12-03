import { BOSS_WAVES, WAVE_COUNT } from './config';
import { nextRandom, pick, shuffle } from './rng';
import type { BossKind, EnemyKind, MapEvent, WaveGroup, WavePlan } from './types';

/** threat each enemy costs from the wave budget */
const COST: Partial<Record<EnemyKind, number>> = { grunt: 1, runner: 1.1, swarm: 0.4, brute: 4.2 };
const UNLOCK: Array<[EnemyKind, number]> = [['grunt', 1], ['runner', 2], ['swarm', 3], ['brute', 4]];
const EVERY: Partial<Record<EnemyKind, number>> = { grunt: 0.9, runner: 0.7, swarm: 0.25, brute: 2.2 };
const EVENTS: MapEvent[] = ['fog', 'bounty', 'rush'];

export const waveBudget = (wave: number) => Math.round(8 + 3.5 * wave + 0.45 * wave * wave);

function groupsFor(rng: { rng: number }, wave: number): WaveGroup[] {
  const pool = UNLOCK.filter(([, w]) => w <= wave).map(([k]) => k);
  const kinds = shuffle(rng, pool).slice(0, Math.min(pool.length, 1 + Math.floor(nextRandom(rng) * 3)));
  const weights = kinds.map(() => 0.5 + nextRandom(rng));
  const total = weights.reduce((a, b) => a + b, 0);
  const budget = waveBudget(wave);
  let delay = 0;
  return kinds.map((kind, i) => {
    const count = Math.max(kind === 'brute' ? 1 : 3, Math.round((budget * weights[i]!) / total / COST[kind]!));
    const group: WaveGroup = { kind, count, every: EVERY[kind]! * (0.8 + 0.4 * nextRandom(rng)), delay };
    delay += 2 + nextRandom(rng) * 5;
    return group;
  });
}

/** Every run draws its own waves: compositions, warded words, elites, map events and boss order all come from the seed. */
export function planWaves(rng: { rng: number }, lexicon: number): WavePlan[] {
  const midBosses = shuffle<BossKind>(rng, ['golem', 'witch', 'tunneler']);
  const words = lexicon > 0 ? shuffle(rng, Array.from({ length: lexicon }, (_, i) => i)) : [];
  const plans: WavePlan[] = [];
  for (let wave = 1; wave <= WAVE_COUNT; wave++) {
    const bossAt = BOSS_WAVES.indexOf(wave);
    const bosses: BossKind[] = bossAt < 0 ? [] : bossAt < 2 ? [midBosses[bossAt]!] : ['king', midBosses[2]!];
    const groups = groupsFor(rng, wave);
    bosses.forEach((kind, i) => groups.push({ kind, count: 1, every: 1, delay: 3 + i * 18 }));
    plans.push({
      groups,
      ward: words.length && wave > 1 ? words[(wave - 2) % words.length]! : null,
      wardShare: Math.min(0.45, 0.15 + 0.025 * wave),
      eliteShare: wave < 3 ? 0 : Math.min(0.3, 0.04 * wave),
      event: wave >= 3 && nextRandom(rng) < 0.45 ? pick(rng, EVENTS) : null,
      bosses,
    });
  }
  return plans;
}
