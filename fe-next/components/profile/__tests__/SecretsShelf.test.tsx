import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, fallback?: string, vars?: Record<string, string>) =>
      (fallback ?? key).replace(/\{(\w+)\}/g, (_m, k: string) => vars?.[k] ?? ''),
  }),
}));

import { SecretsShelf } from '../SecretsShelf';
import { HIDDEN_ACHIEVEMENTS } from '@/lib/achievements/hiddenAchievements';
import { markEarned } from '@/lib/achievements/hiddenAchievementState';

describe('SecretsShelf', () => {
  beforeEach(() => localStorage.clear());

  it('Given two secrets found on this device, Then it counts them and keeps the rest hidden', () => {
    markEarned('ring_master');
    markEarned('board_sweep');
    render(<SecretsShelf />);
    expect(screen.getByRole('heading').textContent).toBe(`Secrets found: 2 of ${HIDDEN_ACHIEVEMENTS.length}`);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(HIDDEN_ACHIEVEMENTS.length);
    expect(items.filter((li) => li.hasAttribute('data-earned'))).toHaveLength(2);
    expect(screen.getByText('hiddenAchievement.ring_master.title')).toBeInTheDocument();
  });

  it('Given nothing found yet, Then every slot is a question mark', () => {
    render(<SecretsShelf />);
    expect(screen.getAllByText('?')).toHaveLength(HIDDEN_ACHIEVEMENTS.length);
  });
});
