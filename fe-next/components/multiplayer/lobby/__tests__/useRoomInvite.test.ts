// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';

const { copyJoinUrl, getJoinUrl, trackShareCompleted } = vi.hoisted(() => ({
  copyJoinUrl: vi.fn().mockResolvedValue(true),
  getJoinUrl: vi.fn((code: string, utm?: string, host?: string) => `https://x.test/en?room=${code}&utm_source=${utm}&host=${host}`),
  trackShareCompleted: vi.fn(),
}));
vi.mock('@/utils/share', () => ({ copyJoinUrl, getJoinUrl, trackShareCompleted }));
vi.mock('@/utils/viralTracking', () => ({ trackReferralInviteSent: vi.fn() }));

import { useRoomInvite } from '../useRoomInvite';

const t = (k: string) => k;

describe('useRoomInvite — one invite action that always names the host', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, 'share', { value: vi.fn().mockResolvedValue(undefined), configurable: true, writable: true });
  });

  it('builds the join link with the host name and the surface as utm source', () => {
    const { result } = renderHook(() => useRoomInvite({ gameCode: 'ABC123', hostName: 'Dana', utmSource: 'lobby-invite', t }));
    expect(getJoinUrl).toHaveBeenCalledWith('ABC123', 'lobby-invite', 'Dana');
    expect(result.current.joinUrl).toContain('host=Dana');
  });

  it('Given the native share sheet, When the invite is shared, Then it opens with the named link and counts the share', async () => {
    const { result } = renderHook(() => useRoomInvite({ gameCode: 'ABC123', hostName: 'Dana', utmSource: 'lobby-invite', t }));
    await act(() => result.current.share());
    expect(navigator.share).toHaveBeenCalledWith(expect.objectContaining({ url: expect.stringContaining('host=Dana') }));
    expect(trackShareCompleted).toHaveBeenCalledWith('web_share_api', expect.objectContaining({ utm_source: 'lobby-invite' }));
    expect(copyJoinUrl).not.toHaveBeenCalled();
  });

  it('Given copy with emoji, When the invite is shared, Then the share sheet gets the text without emoji', async () => {
    const emojiT = (k: string) => (k === 'share.title' ? '🎮 Play LexiClash' : '🔥 Join my room');
    const { result } = renderHook(() => useRoomInvite({ gameCode: 'ABC123', hostName: 'Dana', utmSource: 'lobby-invite', t: emojiT }));
    await act(() => result.current.share());
    const arg = (navigator.share as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg.title).toBe('Play LexiClash');
    expect(arg.text).toBe('Join my room');
  });

  it('Given no share sheet, When the invite is shared, Then the named link is copied instead and the button says so', async () => {
    Reflect.deleteProperty(navigator, 'share');
    const { result } = renderHook(() => useRoomInvite({ gameCode: 'ABC123', hostName: 'Dana', utmSource: 'lobby-invite', t }));
    await act(() => result.current.share());
    expect(copyJoinUrl).toHaveBeenCalledWith('ABC123', t, 'lobby-invite', 'Dana');
    expect(result.current.copied).toBe(true);
  });

  it('copies when the share sheet refuses, but not when the player dismisses it', async () => {
    const share = navigator.share as unknown as ReturnType<typeof vi.fn>;
    share.mockRejectedValueOnce(new DOMException('no', 'NotAllowedError'));
    const { result } = renderHook(() => useRoomInvite({ gameCode: 'ABC123', hostName: 'Dana', utmSource: 'lobby-invite', t }));
    await act(() => result.current.share());
    expect(copyJoinUrl).toHaveBeenCalledTimes(1);
    share.mockRejectedValueOnce(new DOMException('cancel', 'AbortError'));
    await act(() => result.current.share());
    expect(copyJoinUrl).toHaveBeenCalledTimes(1);
    expect(trackShareCompleted).not.toHaveBeenCalled();
  });
});
