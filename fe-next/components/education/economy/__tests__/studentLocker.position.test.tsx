import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'he', dir: 'rtl' }),
}));
vi.mock('../useChestLocker', () => ({
  useChestLocker: () => ({
    items: [{ gameCode: 'ABC', roundId: '3', rarity: 'epic', xp: 60, itemId: 'tile-neon', createdAt: 'x' }],
    refresh: vi.fn(),
  }),
}));
vi.mock('../useStudentAvatar', () => ({ useStudentAvatar: () => DEFAULT_AVATAR_CONFIG }));

import StudentLocker from '../StudentLocker';
import { DEFAULT_AVATAR_CONFIG } from '@/shared/types/customAvatar';

afterEach(cleanup);

describe('StudentLocker popover', () => {
  it('Given a chip at the screen edge in RTL, When opened, Then the panel is pinned inside the viewport gutters, not hung off the chip', () => {
    render(<StudentLocker />);
    const chip = screen.getByTestId('student-locker');
    chip.getBoundingClientRect = () => ({ top: 120, bottom: 164, left: 300, right: 350, width: 50, height: 44, x: 300, y: 120, toJSON: () => ({}) });
    fireEvent.click(chip);
    const panel = screen.getByTestId('student-locker-panel');
    expect(panel.className).toMatch(/\bfixed\b/);
    expect(panel.className).toMatch(/\binset-x-3\b/);
    expect(panel.style.top).toBe('172px');
  });

  it('Given it is open, When Escape is pressed, Then it closes', () => {
    render(<StudentLocker />);
    fireEvent.click(screen.getByTestId('student-locker'));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByTestId('student-locker-panel')).toBeNull();
  });

  it('Given it is open, When the page behind is tapped, Then it closes', () => {
    render(<StudentLocker />);
    fireEvent.click(screen.getByTestId('student-locker'));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByTestId('student-locker-panel')).toBeNull();
  });
});
