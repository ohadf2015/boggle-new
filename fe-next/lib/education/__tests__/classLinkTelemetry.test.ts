import { beforeEach, describe, expect, it, vi } from 'vitest';

const { track } = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: track }));

import { trackClassLinkClicked, trackClassLinkOpenedFromUrl, trackClassLinkResult, trackClassLinkShown } from '../classLinkTelemetry';

describe('classLinkTelemetry', () => {
  beforeEach(() => track.mockReset());

  it('Given the card, When shown, tapped and answered, Then each step is one event with the class and the screen', () => {
    trackClassLinkShown({ classroomId: 'c1', source: 'teacher_home' });
    trackClassLinkClicked({ classroomId: 'c1', source: 'teacher_home' });
    trackClassLinkResult({ classroomId: 'c1', source: 'teacher_home', result: 'sent' });
    expect(track.mock.calls).toEqual([
      ['class_link_nudge_shown', { classroom_id: 'c1', source: 'teacher_home' }],
      ['class_link_send_clicked', { classroom_id: 'c1', source: 'teacher_home' }],
      ['class_link_send_result', { classroom_id: 'c1', source: 'teacher_home', result: 'sent' }],
    ]);
  });

  it('Given the email link, When a teacher page opens from it, Then one open is counted with the page', () => {
    expect(trackClassLinkOpenedFromUrl(new URLSearchParams('classroomId=c1&utm_campaign=class_link'), 'game')).toBe(true);
    expect(track).toHaveBeenCalledWith('class_link_opened', { classroom_id: 'c1', page: 'game', source: 'email' });
  });

  it('Given the automatic email, When a teacher page opens from it, Then the open says it came from the automatic send', () => {
    expect(trackClassLinkOpenedFromUrl(new URLSearchParams('classroomId=c1&src=auto&utm_campaign=class_link'), 'sheet')).toBe(true);
    expect(track).toHaveBeenCalledWith('class_link_opened', { classroom_id: 'c1', page: 'sheet', source: 'email_auto' });
  });

  it('Given any other visit, When the page opens, Then nothing is counted', () => {
    expect(trackClassLinkOpenedFromUrl(new URLSearchParams('utm_campaign=repeat_class'), 'sheet')).toBe(false);
    expect(track).not.toHaveBeenCalled();
  });
});
