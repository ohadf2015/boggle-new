/** The daily scores, in Redis: they outlive a restart and go away by themselves. */
import type { Redis } from 'ioredis';
import { TOP, slotKey, type DailyBoard, type DailyEntry, type DailySlot, type DailyStanding } from '../../shared/v2/daily';

type Client = Pick<Redis, 'hsetnx' | 'hmget' | 'hget' | 'zadd' | 'zcard' | 'zcount' | 'zrevrange' | 'expire'>;
const KEEP_S = 9 * 86_400;

export class RedisBoard implements DailyBoard {
  constructor(private readonly client: () => Client | null) {}

  private redis(): Client {
    const c = this.client();
    if (!c) throw new Error('no redis');
    return c;
  }

  async load(slot: DailySlot, key: string): Promise<DailyStanding> {
    const redis = this.redis();
    const [who, score] = keys(slot);
    const [of, best, raw] = await Promise.all([redis.zcard(score), redis.zrevrange(score, 0, TOP - 1), redis.hget(who, key)]);
    const entries = best.length ? await redis.hmget(who, ...best) : [];
    const above = (n: number) => redis.zcount(score, `(${n}`, '+inf');
    const top = best.flatMap((k, i) => (entries[i] ? [{ k, entry: JSON.parse(entries[i]) as DailyEntry }] : []));
    const mine = raw ? (JSON.parse(raw) as DailyEntry) : null;
    return {
      of,
      top: top.map(({ k, entry }) => ({ ...entry, me: k === key, place: 1 + top.filter((o) => o.entry.score > entry.score).length })),
      mine: mine && { score: mine.score, wave: mine.wave, waves: mine.waves, stars: mine.stars, place: 1 + (await above(mine.score)) },
    };
  }

  async record(slot: DailySlot, key: string, entry: DailyEntry): Promise<DailyStanding> {
    const redis = this.redis();
    const [who, score] = keys(slot);
    await redis.hsetnx(who, key, JSON.stringify(entry));
    // Ranked by what is stored, every time: a save that broke halfway is finished by the next one.
    const kept = JSON.parse((await redis.hget(who, key))!) as DailyEntry;
    await redis.zadd(score, 'NX', kept.score, key);
    await Promise.all([redis.expire(who, KEEP_S), redis.expire(score, KEEP_S)]);
    return this.load(slot, key);
  }
}

const keys = (slot: DailySlot): [string, string] => [`v2:daily:${slotKey(slot)}:who`, `v2:daily:${slotKey(slot)}:score`];
