// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('react-hot-toast', () => ({ default: Object.assign(vi.fn(), { success: vi.fn() }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/utils/viralTracking', () => ({ trackReferralInviteSent: vi.fn() }));

import { copyJoinUrl, shareViaWhatsApp } from '@/utils/share';

describe('every lobby invite carries the host name', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'location', {
      value: { origin: 'https://lexiclash.live', pathname: '/he/multiplayer' },
      writable: true,
    });
  });

  it('Given a host name, When the link is copied, Then the copied link names the host', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await copyJoinUrl('ABC123', null, 'lobby-invite', 'Dana');
    const url = new URL(writeText.mock.calls[0][0]);
    expect(url.pathname).toBe('/he');
    expect(url.searchParams.get('room')).toBe('ABC123');
    expect(url.searchParams.get('host')).toBe('Dana');
    expect(url.searchParams.get('utm_source')).toBe('lobby-invite');
  });

  it('Given a host name, When shared to WhatsApp, Then the WhatsApp link names the host', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    shareViaWhatsApp('ABC123', '', (k: string) => k, 'Dana');
    const sent = decodeURIComponent(String(open.mock.calls[0]?.[0] ?? (window.location as unknown as { href?: string }).href ?? ''));
    expect(sent).toContain('host=Dana');
    open.mockRestore();
  });
});
