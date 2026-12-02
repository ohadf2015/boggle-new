import { createRoom, joinRoom, scoresOf, snapshotOf, startRoom, tickRoom } from '@/lib/holidays/arcade/party/room.server';
import { exportPartyRoom, importPartyRoom } from '@/lib/holidays/arcade/party/persist';

describe('party room persist', () => {
  it('Given a live catch round, when it is exported and imported, then scores, clock, and the next draw match the room that never left memory', () => {
    const live = createRoom('catch', 7, () => 0.42);
    joinRoom(live, 'Ana');
    startRoom(live, live.hostToken, 1_000);
    tickRoom(live, 2);
    const before = scoresOf(live);
    const clock = live.sim!.time;

    const back = importPartyRoom(exportPartyRoom(live));

    expect(back?.code).toBe(live.code);
    expect(back?.hostToken).toBe(live.hostToken);
    expect(back?.players.map((p) => p.token)).toEqual(live.players.map((p) => p.token));
    expect(scoresOf(back!)).toEqual(before);
    expect(back!.sim!.time).toBe(clock);

    tickRoom(live, 0.5);
    tickRoom(back!, 0.5);
    expect(scoresOf(back!)).toEqual(scoresOf(live));
    expect(snapshotOf(back!)).toEqual(snapshotOf(live));
  });

  it('Given a corrupt payload, when it is imported, then the room is dropped instead of crashing boot', () => {
    expect(importPartyRoom('nope')).toBeNull();
    expect(importPartyRoom('{"code":"ZZZZ"}')).toBeNull();
  });
});
