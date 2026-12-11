import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const track = vi.hoisted(() => vi.fn());
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'he' }) }));

import { HomeTeacherRoomCard, HOME_ROOM_CARD_KEY } from '../HomeTeacherRoomCard';

describe('HomeTeacherRoomCard', () => {
  beforeEach(() => {
    track.mockClear();
    localStorage.clear();
  });

  it('Given Teacher Home, Then it opens the room and starts a post, tracking where the teacher came from', () => {
    render(<HomeTeacherRoomCard />);
    expect(screen.getByRole('link', { name: 'teacherRoom.entry.homeOpen' })).toHaveAttribute('href', '/he/teacher/community?from=home');
    const share = screen.getByRole('link', { name: 'teacherRoom.entry.homeShare' });
    expect(share).toHaveAttribute('href', '/he/teacher/community?compose=1&from=home');
    expect(track).toHaveBeenCalledWith('teacher_community_entry_shown', { source: 'home' });
    fireEvent.click(share);
    expect(track).toHaveBeenCalledWith('teacher_community_entry_clicked', { source: 'home', action: 'share' });
  });

  it('Given the teacher closes it, Then it stays closed', () => {
    const { unmount } = render(<HomeTeacherRoomCard />);
    fireEvent.click(screen.getByRole('button', { name: 'teacherRoom.entry.dismiss' }));
    expect(screen.queryByRole('link')).toBeNull();
    expect(localStorage.getItem(HOME_ROOM_CARD_KEY)).toBe('1');
    unmount();
    render(<HomeTeacherRoomCard />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
