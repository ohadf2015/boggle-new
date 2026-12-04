// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { __resetHolidayStore } from '@/lib/holidays/holidayDom';
import { HolidayArcadeCard } from '../HolidayArcadeCard';

const t = (key: string, params: Record<string, string | number> = {}) => `${key}${Object.keys(params).length ? JSON.stringify(params) : ''}`;
const wear = (...classes: string[]) => {
  document.documentElement.className = classes.join(' ');
  __resetHolidayStore();
};

describe('HolidayArcadeCard', () => {
  afterEach(() => {
    vi.useRealTimers();
    wear();
  });

  it('given no holiday is read yet, then it holds the card height with an empty box', () => {
    wear();
    const { container } = render(<HolidayArcadeCard lang="en" t={t} />);
    expect(screen.queryByTestId('hp-holiday-arcade')).toBeNull();
    expect((container.firstChild as HTMLElement).className).toContain('h-[298px]');
  });

  it('given Hanukkah is live, then each game opens straight from its tile and the button opens the arcade', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 4, 18));
    wear('holiday-hanukkah', 'holiday-live');
    render(<HolidayArcadeCard lang="he" t={t} />);
    const card = screen.getByTestId('hp-holiday-arcade');
    expect(card.getAttribute('data-state')).toBe('open');
    expect(card.className).toContain('h-[298px]');
    const hrefs = [...card.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/he/holiday-arcade?g=latke', '/he/holiday-arcade?g=spin', '/he/holiday-arcade?g=catch', '/he/holiday-arcade']);
    expect(card.textContent).toContain('holiday.arcade.lobby.night{"n":1,"total":8}');
  });

  it('given Christmas is only announced, then the games are locked with the countdown and nothing opens the closed arcade', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 4, 12));
    wear('holiday-christmas', 'holiday-preview');
    render(<HolidayArcadeCard lang="en" t={t} />);
    const card = screen.getByTestId('hp-holiday-arcade');
    expect(card.getAttribute('data-state')).toBe('soon');
    expect(card.textContent).toContain('holiday.home.daysLeft{"count":9}');
    expect([...card.querySelectorAll('a')].some((a) => a.getAttribute('href')?.includes('holiday-arcade'))).toBe(false);
    expect(card.querySelectorAll('[aria-disabled="true"]')).toHaveLength(3);
  });
});
