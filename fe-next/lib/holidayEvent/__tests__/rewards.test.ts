import { describe, it, expect } from 'vitest';
import { holidayReward, HOLIDAY_PART_KEYS, HOLIDAY_ALL_PART_KEYS, eventKeyFor } from '../rewards';
import { windowFor } from '@/lib/holidays/calendar';

describe('holiday rewards', () => {

  it('Given an index off the track, then there is no reward', () => {
    expect(holidayReward('hanukkah', 8)).toBeNull();
    expect(holidayReward('christmas', -1)).toBeNull();
  });

  it('lists all ten holiday part keys once', () => {
    expect(new Set(HOLIDAY_PART_KEYS).size).toBe(10);
    expect(HOLIDAY_ALL_PART_KEYS).toEqual(expect.arrayContaining([...HOLIDAY_PART_KEYS, 'accessory:goldDreidelPin', 'accessory:goldOrnament', 'accessory:goldGeltMedal', 'accessory:goldBell']));
    expect(HOLIDAY_ALL_PART_KEYS).toHaveLength(14);
  });

  it('Given the 2027 Hanukkah window spilling into 2028, then the event key uses the start year', () => {
    const win = windowFor('hanukkah', '2028-01-01');
    expect(win).not.toBeNull();
    expect(eventKeyFor(win!)).toBe('hanukkah-2027');
  });
});
