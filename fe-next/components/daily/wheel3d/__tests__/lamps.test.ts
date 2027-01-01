import { describe, expect, it } from 'vitest';
import { LAMPS, lampAngle, lampLevel, freshLamp } from '../lamps';

describe('rim lamps', () => {
  it('lights one lamp a word, from the top', () => {
    expect(Array.from({ length: LAMPS }, (_, i) => lampLevel(i, 3)).filter(Boolean)).toHaveLength(3);
    expect(lampLevel(0, 1)).toBe(1);
    expect(lampLevel(1, 1)).toBe(0);
    expect(freshLamp(0)).toBeNull();
    expect(freshLamp(1)).toBe(0);
  });
  it('starts a second colour once the rim is full, so a long round keeps building', () => {
    expect(lampLevel(0, LAMPS)).toBe(1);
    expect(lampLevel(0, LAMPS + 1)).toBe(2);
    expect(lampLevel(1, LAMPS + 1)).toBe(1);
    expect(freshLamp(LAMPS + 1)).toBe(0);
    expect(lampLevel(0, LAMPS * 9)).toBe(3);
  });
  it('runs clockwise, and the other way for right-to-left words', () => {
    expect(lampAngle(10, 'ltr') - lampAngle(0, 'ltr')).toBe(90);
    expect(lampAngle(10, 'rtl') - lampAngle(0, 'rtl')).toBe(-90);
  });
  it('starts beside the top letter, which would hide the first words\' lamps', () => {
    expect(lampAngle(0, 'ltr')).toBe(18);
    expect(lampAngle(0, 'rtl')).toBe(-18);
  });
});
