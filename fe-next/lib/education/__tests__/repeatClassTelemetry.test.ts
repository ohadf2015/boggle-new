import { describe, expect, it, vi, beforeEach } from 'vitest';

const { track } = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: track }));

import { trackRepeatClassOpenedFromUrl } from '../repeatClassTelemetry';

describe('trackRepeatClassOpenedFromUrl', () => {
  beforeEach(() => track.mockReset());

  it('Given the reminder email link, When the game page opens, Then it counts one open for that class', () => {
    expect(trackRepeatClassOpenedFromUrl(new URLSearchParams('classroomId=c1&mode=classic&utm_campaign=repeat_class'))).toBe(true);
    expect(track).toHaveBeenCalledWith('repeat_class_opened', { classroom_id: 'c1', source: 'email' });
  });

  it('Given any other visit, When the game page opens, Then nothing is counted', () => {
    expect(trackRepeatClassOpenedFromUrl(new URLSearchParams('classroomId=c1&utm_campaign=lesson_reminder'))).toBe(false);
    expect(track).not.toHaveBeenCalled();
  });
});
