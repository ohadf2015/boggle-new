import { describe, expect, it } from 'vitest';
import { playerArm, roomArm } from '../decide';

const ids = Array.from({ length: 4000 }, (_, i) => (i * 7919 + 100000).toString(16).padStart(16, 'a'));

describe('playerArm', () => {
  it('keeps a player on one side every day, about half on each', () => {
    const deep = ids.filter((id) => playerArm(id, 'half') === '3d').length / ids.length;
    expect(deep).toBeGreaterThan(0.46);
    expect(deep).toBeLessThan(0.54);
    for (const id of ids.slice(0, 50)) expect(playerArm(id, 'half')).toBe(playerArm(id, 'half'));
  });
  it('does not follow the Classic split, so the two comparisons stay apart', () => {
    const same = ids.filter((id) => playerArm(id, 'half') === roomArm(id, 'half')).length / ids.length;
    expect(same).toBeGreaterThan(0.45);
    expect(same).toBeLessThan(0.55);
  });
  it('has no side without the switch or without a player', () => {
    expect(playerArm(ids[0], 'off')).toBeNull();
    expect(playerArm('', 'half')).toBeNull();
    expect(playerArm(ids[0], 'all')).toBe('3d');
  });
});
