import { describe, it, expect } from 'vitest';
import { rivalAction } from '../rivalAction';

describe('rivalAction', () => {
  it('offers the next unplayed mode while one is open', () => {
    expect(rivalAction({ chasing: true, gap: 150, next: 'word-hunt' })).toEqual({ kind: 'play', mode: 'word-hunt' });
  });

  it('with every mode played, sends you to climb higher in Word Tower by the metres it takes', () => {
    // 992 points behind: 993 to pass, 5 points a metre -> 199 m.
    expect(rivalAction({ chasing: true, gap: 992, next: null })).toEqual({ kind: 'tower', metres: 199 });
  });

  it('a tie still needs one more metre', () => {
    expect(rivalAction({ chasing: true, gap: 0, next: null })).toEqual({ kind: 'tower', metres: 1 });
  });

  it('nothing to chase when you lead, or while the played status loads', () => {
    expect(rivalAction({ chasing: false, gap: 200, next: 'word-hunt' })).toBeNull();
    expect(rivalAction({ chasing: true, gap: 10, next: undefined })).toBeNull();
  });
});
