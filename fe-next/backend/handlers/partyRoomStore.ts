import { getSharedRedisClient } from '../redis/connection';
import { REDIS_PREFIX, REDIS_VERSION } from '../redis/config';
import { exportPartyRoom, importPartyRoom } from '@/lib/holidays/arcade/party/persist';
import type { PartyRoom } from '@/lib/holidays/arcade/party/room.server';
import logger from '../utils/logger';

/** 30 min idle sweep + 5 min so a drain during shutdown is still readable on boot. */
const TTL_S = 35 * 60;
const INDEX = `${REDIS_PREFIX}:${REDIS_VERSION}:party:rooms`;
const keyOf = (code: string) => `${REDIS_PREFIX}:${REDIS_VERSION}:party:room:${code}`;

/**
 * Party rooms are ticked by ONE process. Redis is the durability log so a
 * deploy (SIGTERM + new boot) can rehydrate them. Do not raise Railway
 * numReplicas until a single owner locks each room — two tickers would
 * double-step the same sim.
 *
 * Ceiling measured 2026-11-29 on this worker (isolated tick, 8 players, mixed
 * catch/splat/dash, 40 ticks): 800 rooms p99 3.86ms of the 50ms budget, 0 join
 * failures. 200 rooms p99 2.13ms. Sim is not the bottleneck; do not raise
 * replicas to buy party capacity until a single owner locks each room.
 */
export type PartyRedis = {
  setex(key: string, ttl: number, value: string): Promise<unknown>;
  get(key: string): Promise<string | null>;
  del(...keys: string[]): Promise<unknown>;
  sadd(key: string, ...members: string[]): Promise<unknown>;
  srem(key: string, ...members: string[]): Promise<unknown>;
  smembers(key: string): Promise<string[]>;
  expire(key: string, ttl: number): Promise<unknown>;
};

let override: PartyRedis | null | undefined;

export function usePartyRedisForTests(client: PartyRedis | null): void {
  override = client;
}

function redis(): PartyRedis | null {
  if (override !== undefined) return override;
  const client = getSharedRedisClient();
  return client ? (client as unknown as PartyRedis) : null;
}

export async function savePartyRoom(room: PartyRoom): Promise<void> {
  const client = redis();
  if (!client) return;
  try {
    await client.setex(keyOf(room.code), TTL_S, exportPartyRoom(room));
    await client.sadd(INDEX, room.code);
    await client.expire(INDEX, TTL_S);
  } catch (err) {
    logger.warn('PARTY', `persist failed for ${room.code}: ${(err as Error).message}`);
  }
}

export async function forgetPartyRoom(code: string): Promise<void> {
  const client = redis();
  if (!client) return;
  try {
    await client.del(keyOf(code));
    await client.srem(INDEX, code);
  } catch (err) {
    logger.warn('PARTY', `forget failed for ${code}: ${(err as Error).message}`);
  }
}

export async function loadPartyRoom(code: string): Promise<PartyRoom | null> {
  const client = redis();
  if (!client) return null;
  try {
    const raw = await client.get(keyOf(code));
    if (!raw) return null;
    return importPartyRoom(typeof raw === 'string' ? raw : String(raw));
  } catch (err) {
    logger.warn('PARTY', `load failed for ${code}: ${(err as Error).message}`);
    return null;
  }
}

export async function loadAllPartyRooms(): Promise<PartyRoom[]> {
  const client = redis();
  if (!client) return [];
  try {
    const codes = await client.smembers(INDEX);
    const rooms: PartyRoom[] = [];
    for (const code of codes) {
      const room = await loadPartyRoom(code);
      if (room) rooms.push(room);
      else await forgetPartyRoom(code);
    }
    return rooms;
  } catch (err) {
    logger.warn('PARTY', `load-all failed: ${(err as Error).message}`);
    return [];
  }
}
