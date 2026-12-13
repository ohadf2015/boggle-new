import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const track = vi.hoisted(() => vi.fn());
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));

import { ShareWhatWorkedNudge, showShareWhatWorked, SHARE_NUDGE_KEY } from '../ShareWhatWorkedNudge';

const t = (key: string) => key;

describe('showShareWhatWorked', () => {
  it.each([
    [false, 4, true],
    [true, 4, false],
    [false, 0, false],
  ])('Given practice=%s and %i students, Then the prompt shows: %s', (practice, students, shown) => {
    expect(showShareWhatWorked(practice, students)).toBe(shown);
  });
});

describe('ShareWhatWorkedNudge', () => {
  beforeEach(() => {
    track.mockClear();
    localStorage.clear();
  });

  it('Given a finished class round, Then it links to a new Teachers’ room post in a new tab and tracks the tap', () => {
    render(<ShareWhatWorkedNudge language="he" t={t} />);
    const link = screen.getByRole('link', { name: 'teacherRoom.entry.afterGameCta' });
    expect(link).toHaveAttribute('href', '/he/teacher/community?compose=1&from=after_game');
    expect(link).toHaveAttribute('target', '_blank');
    expect(track).toHaveBeenCalledWith('teacher_community_entry_shown', { source: 'after_game' });
    fireEvent.click(link);
    expect(track).toHaveBeenCalledWith('teacher_community_entry_clicked', { source: 'after_game' });
  });

  it('Given the teacher dismissed it today, Then it stays hidden until tomorrow', () => {
    const { unmount } = render(<ShareWhatWorkedNudge language="en" t={t} />);
    fireEvent.click(screen.getByRole('button', { name: 'teacherRoom.entry.dismiss' }));
    expect(screen.queryByRole('link')).toBeNull();
    expect(localStorage.getItem(SHARE_NUDGE_KEY)).toBeTruthy();
    unmount();
    render(<ShareWhatWorkedNudge language="en" t={t} />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
