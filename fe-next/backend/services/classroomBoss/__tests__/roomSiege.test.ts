import { describe, it, expect, vi, beforeEach } from 'vitest';

const sent: Array<{ event: string; data: unknown }> = [];
vi.mock('../../../utils/socketHelpers.js', () => ({
  getGameRoom: (c: string) => `game:${c}`,
  broadcastToRoom: (_io: unknown, _room: string, event: string, data: unknown) => sent.push({ event, data }),
  volatileBroadcastToRoom: (_io: unknown, _room: string, event: string, data: unknown) => sent.push({ event, data }),
}));

import { armRoomBoss, startRoomBossClock, tickRoomBoss, hitRoomBoss, endRoomBoss, hasRoomBoss, roomBossWon } from '../roomBoss';
import { CLASSROOM_SIEGE_EVENTS, SIEGE_ID } from '@/shared/types/classroomSiege';

const io = {} as never;
const game = () => ({ isClassroom: true, gameSessionId: 's1', modeHistory: ['classic'], language: 'en', lessonVocabulary: new Set(['orbit']) }) as never;
const views = () => sent.filter((s) => s.event === CLASSROOM_SIEGE_EVENTS.state).map((s) => s.data as { enemies: Array<{ hp: number }>; status: string } | null);

describe('word siege through the boss hooks', () => {
  beforeEach(() => { sent.length = 0; });

  it('arms a siege, marches it on the round clock and lets any accepted word shoot', () => {
    const g = game();
    armRoomBoss(io, 'ABC', g, { bossId: SIEGE_ID, students: 8, roundSeconds: 120, now: 0 });
    expect(hasRoomBoss(g)).toBe(false);
    startRoomBossClock(g, 3000);
    tickRoomBoss(io, 'ABC', g, 8000);
    const before = views().at(-1)!.enemies.reduce((a, e) => a + e.hp, 0);
    expect(before).toBeGreaterThan(0);
    expect(hitRoomBoss(io, 'ABC', g, { username: 'dana', word: 'rat', score: 3, now: 8000 })).toBeNull();
    expect(views().at(-1)!.enemies.reduce((a, e) => a + e.hp, 0)).toBeLessThan(before);
  });

  it('records a surviving castle as a class win at round end', () => {
    const g = game();
    armRoomBoss(io, 'WIN', g, { bossId: SIEGE_ID, students: 8, roundSeconds: 120, now: 0 });
    endRoomBoss(io, 'WIN', g, 5000);
    expect(views().at(-1)!.status).toBe('held');
    expect(roomBossWon('WIN', 's1')).toBe(true);
  });

  it('the next round clears the siege', () => {
    const g = game();
    armRoomBoss(io, 'ABC', g, { bossId: SIEGE_ID, students: 8, roundSeconds: 120, now: 0 });
    armRoomBoss(io, 'ABC', g, { bossId: undefined, students: 8, roundSeconds: 120 });
    expect(views().at(-1)).toBeNull();
    sent.length = 0;
    tickRoomBoss(io, 'ABC', g, 9000);
    expect(sent).toHaveLength(0);
  });
});
