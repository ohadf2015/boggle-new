import Redis from 'ioredis';
import { afterAll, describe, expect, it } from 'vitest';
import { MemoryBoard, type DailyBoard, type DailyEntry } from '../../../shared/v2/daily';
import { RedisBoard } from '../dailyBoard';

type Client = NonNullable<ReturnType<ConstructorParameters<typeof RedisBoard>[0]>>;

/** Just the commands the board uses, answering the way Redis does. */
function fakeRedis(): Client {
  const hashes = new Map<string, Map<string, string>>();
  const sets = new Map<string, Map<string, number>>();
  const at = <V>(m: Map<string, Map<string, V>>, k: string) => { if (!m.has(k)) m.set(k, new Map()); return m.get(k)!; };
  return {
    hsetnx: async (k: string, f: string, v: string) => (at(hashes, k).has(f) ? 0 : (at(hashes, k).set(f, v), 1)),
    hget: async (k: string, f: string) => at(hashes, k).get(f) ?? null,
    hmget: async (k: string, ...f: string[]) => f.map((x) => at(hashes, k).get(x) ?? null),
    zadd: async (k: string, _nx: 'NX', s: number, m: string) => (at(sets, k).has(m) ? 0 : (at(sets, k).set(m, s), 1)),
    zcard: async (k: string) => at(sets, k).size,
    zcount: async (k: string, min: string) => [...at(sets, k).values()].filter((s) => s > Number(min.slice(1))).length,
    zrevrange: async (k: string, a: number, b: number) => [...at(sets, k)].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? 1 : -1)).slice(a, b + 1).map(([m]) => m),
    expire: async () => 1,
  } as unknown as Client;
}

const local = process.env.V2_TEST_REDIS_PORT ? new Redis(Number(process.env.V2_TEST_REDIS_PORT), '127.0.0.1') : null;
afterAll(() => local?.disconnect());

const boards: [string, () => DailyBoard][] = [
  ['memory', () => new MemoryBoard()],
  ['redis', () => { const c = fakeRedis(); return new RedisBoard(() => c); }],
  ...(local ? [['a real redis', () => new RedisBoard(() => local)] as [string, () => DailyBoard]] : []),
];
const entry = (name: string, score: number): DailyEntry => ({ name, look: { color: 1, hat: 2 }, score, wave: 3 });

describe.each(boards)('the daily scores in %s', (_n, make) => {
  const slot = { day: `t${Date.now()}`, lang: 'he', game: 'run' } as const;

  it('keeps the first score, shares a place on a tie and counts everybody', async () => {
    const b = make();
    expect(await b.load(slot, 'k1')).toEqual({ of: 0, top: [], mine: null });
    await b.record(slot, 'k1', entry('Noa', 50));
    await b.record(slot, 'k2', entry('Dan', 90));
    await b.record(slot, 'k3', entry('Lia', 50));
    const s = await b.record(slot, 'k1', entry('Noa', 999));
    expect(s.mine).toEqual({ score: 50, wave: 3, place: 2 });
    expect(s.of).toBe(3);
    expect(s.top.map((r) => [r.score, r.place]).sort()).toEqual([[50, 2], [50, 2], [90, 1]].sort());
    expect(s.top.filter((r) => r.me).map((r) => r.name)).toEqual(['Noa']);
    expect(JSON.stringify(s)).not.toMatch(/k[123]/);
  });

  it('shows ten, and still knows the place of the twelfth', async () => {
    const b = make();
    const day = { ...slot, day: `${slot.day}b` };
    for (let i = 1; i <= 12; i++) await b.record(day, `p${i}`, entry(`P${i}`, 100 - i));
    const s = await b.load(day, 'p12');
    expect(s.top).toHaveLength(10);
    expect(s).toMatchObject({ of: 12, mine: { place: 12 } });
  });
});

it('fails loudly without redis, so nobody is told they have not played', async () => {
  await expect(new RedisBoard(() => null).load({ day: 'd', lang: 'en', game: 'run' }, 'k')).rejects.toThrow('no redis');
});
