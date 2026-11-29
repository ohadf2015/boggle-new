import { describe, it, expect } from 'vitest';
import { splitTrailingDate } from '../splitTrailingDate';

describe('splitTrailingDate', () => {
  it('peels a trailing (m/d/yyyy) off a lesson title', () => {
    expect(splitTrailingDate('WORDS TO RE-LEARN (10/24/2026)')).toEqual({ title: 'WORDS TO RE-LEARN', date: '(10/24/2026)' });
  });

  it('handles dotted and dashed dates', () => {
    expect(splitTrailingDate('Unit 3 (24.10.2026)')).toEqual({ title: 'Unit 3', date: '(24.10.2026)' });
    expect(splitTrailingDate('Unit 3 (2026-10-24)')).toEqual({ title: 'Unit 3', date: '(2026-10-24)' });
  });

  it('leaves a title with no trailing date alone', () => {
    expect(splitTrailingDate('Transition Words')).toEqual({ title: 'Transition Words', date: null });
  });

  it('does not treat a mid-title number group as a date', () => {
    expect(splitTrailingDate('Band (1/2) words')).toEqual({ title: 'Band (1/2) words', date: null });
  });

  it('never returns an empty title', () => {
    expect(splitTrailingDate('(10/24/2026)')).toEqual({ title: '(10/24/2026)', date: null });
  });
});
