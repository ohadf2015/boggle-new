/**
 * On a 411×780 Android phone the only close control was pinned to the
 * viewport's top-right corner. That corner is the site header's menu button
 * and, in the edge-to-edge WebView, the status bar — so the popup itself
 * showed no X. The cookie bar (z-200) and the bottom tabs then covered the
 * claim button. The X has to live on the card's non-scrolling header, and
 * the dialog has to sit below the status bar and above that bottom chrome.
 */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('react-hot-toast', () => ({ toast: { error: vi.fn() } }));
vi.mock('@/utils/confettiUtils', () => ({ fireConfetti: vi.fn() }));
vi.mock('@/hooks/useDevicePerformance', () => ({
  useDevicePerformance: () => ({ prefersReducedMotion: true, enableGlowEffects: false, isLowEnd: false }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));

import { AdminGiftModal } from '../AdminGiftModal';

const longGift = {
  id: 'g-personal',
  title: 'A note just for you',
  message: 'personal\n'.repeat(80),
  template_type: 'custom' as const,
  xp_amount: 100,
  coin_amount: 50,
};

describe('AdminGiftModal dismiss stays reachable on a long personal gift', () => {
  it('keeps close on the card, clear of the status bar and the bottom chrome', () => {
    const onDismiss = vi.fn();
    render(
      <AdminGiftModal gift={longGift} show onClaim={vi.fn()} onDismiss={onDismiss} />,
    );

    const close = screen.getByRole('button', { name: /close/i });
    const dialog = screen.getByRole('dialog');
    const card = document.querySelector('.gift-card');
    const header = card?.querySelector('[data-gift-header]');
    const scroller = card?.querySelector('[data-gift-scroll]');

    expect(card).toBeTruthy();
    // The X the player looks for is on the popup, not floating over the menu.
    expect(header).toBeTruthy();
    expect(header!.contains(close)).toBe(true);
    // Sticky inside the scrolling card: a long message cannot carry the X off.
    expect(header!.className).toMatch(/sticky/);
    expect(card!.className).toMatch(/overflow-y-auto/);
    expect(card!.className).toMatch(/max-h-full/);
    expect(scroller).toBeTruthy();
    expect(scroller!.contains(close)).toBe(false);
    // Portal so header z-60 cannot trap the dialog under GlobalBottomNav z-80.
    expect(dialog.parentElement).toBe(document.body);
    expect(dialog.className).toContain('z-[90]');
    // Inset below the status bar and above the cookie bar / bottom tabs.
    expect(dialog.className).toContain('gift-dialog');
    expect(close.className).not.toMatch(/safe-area-inset-top/);

    fireEvent.click(close);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape so a player is never stuck in the popup', () => {
    const onDismiss = vi.fn();
    render(
      <AdminGiftModal gift={longGift} show onClaim={vi.fn()} onDismiss={onDismiss} />,
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('does not auto-dismiss again after the player already closed', async () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    let resolveClaim: () => void = () => {};
    const onClaim = vi.fn(() => new Promise<void>((resolve) => { resolveClaim = resolve; }));
    render(<AdminGiftModal gift={longGift} show onClaim={onClaim} onDismiss={onDismiss} />);

    fireEvent.click(screen.getByRole('button', { name: /gift\.claim/ }));
    fireEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    await act(async () => { resolveClaim(); });
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(onDismiss).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
