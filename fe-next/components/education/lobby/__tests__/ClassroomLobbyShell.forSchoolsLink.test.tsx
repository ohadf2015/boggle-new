/**
 * The classroom-game schools CTA lives in LobbySeoTail, clipped to 0x0 on purpose (CLS).
 * The signed-in teacher lobby carries one small visible link to the same page instead.
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => (key === 'education.landing.districtCta.title' ? 'For schools & districts' : key), language: 'he', dir: 'rtl' }),
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

import { ClassroomLobbyShell } from '../ClassroomLobbyShell';

describe('ClassroomLobbyShell — visible For Schools link', () => {
  it('links to the locale schools page from the lobby header, as a plain text link', () => {
    render(<ClassroomLobbyShell pinned={<div />}>body</ClassroomLobbyShell>);
    const link = screen.getByTestId('for-schools-link-classroom_lobby');
    expect(link).toHaveAttribute('href', '/he/education/for-schools');
    expect(link).toHaveAttribute('data-placement', 'classroom_lobby');
    expect(link).toHaveTextContent('For schools & districts');
    expect(link.closest('header')).not.toBeNull();
    expect(link.className).not.toMatch(/(^|\s)(hidden|sr-only|h-0|w-0)(\s|$)/);
    expect(link.className).not.toMatch(/(^|\s)bg-/);
    expect(link.tabIndex).toBe(0);
  });

  it('renders exactly one such link', () => {
    render(<ClassroomLobbyShell pinned={<div />} aside={<div />}>body</ClassroomLobbyShell>);
    expect(screen.getAllByTestId('for-schools-link-classroom_lobby')).toHaveLength(1);
  });
});
