import { readMpPageSource } from './mpPageSource';

/**
 * The teacher's projector lobby already shows every arrival and departure in its roster. The
 * multiplayer join/leave toast sits top-centre and covered the class and lesson chips in the
 * lobby header ("... LEFT THE GAME"), so the classroom host must not get it.
 *
 * Source-contract style (matches PageClient.rosterSounds.test).
 */
const source = readMpPageSource();

describe('PageClient — join/leave toast for the classroom host', () => {
  it('is switched off for the classroom host', () => {
    const call = source.match(/usePlayerJoinLeaveNotifications\(\{[\s\S]*?\}\);/)?.[0] ?? '';
    expect(call).toMatch(/enabled:\s*isActive\s*&&\s*!isClassroomHost/);
  });
});
