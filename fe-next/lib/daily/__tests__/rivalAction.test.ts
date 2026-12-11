import { describe, it, expect } from 'vitest';
import { rivalAction } from '../rivalAction';

describe('rivalAction', () => {
  it('offers the next unplayed mode while one is open', () => {
    expect(rivalAction({ chasing: true, gap: 150, next: 'word-hunt' })).toEqual({ kind: 'play', mode: 'word-hunt' });
  });

  it('with every mode played, offers nothing: Word Tower is not part of the daily board', () => {
    expect(rivalAction({ chasing: true, gap: 992, next: null })).toBeNull();
    expect(rivalAction({ chasing: true, gap: 0, next: null })).toBeNull();
  });

  it('nothing to chase when you lead, or while the played status loads', () => {
    expect(rivalAction({ chasing: false, gap: 200, next: 'word-hunt' })).toBeNull();
    expect(rivalAction({ chasing: true, gap: 10, next: undefined })).toBeNull();
  });
});
