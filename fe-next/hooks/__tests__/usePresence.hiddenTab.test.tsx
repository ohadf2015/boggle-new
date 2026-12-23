import { renderHook, act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const handlers = new Map<string, (data: unknown) => void>();
const socket = {
  emit: vi.fn(),
  on: (event: string, fn: (data: unknown) => void) => handlers.set(event, fn),
  off: (event: string) => handlers.delete(event),
};
const t = (key: string, params?: { seconds: number }) => `${key} ${params?.seconds}`;
vi.mock('@/utils/SocketContext', () => ({ useSocket: () => ({ socket, isConnected: true }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t }) }));

import { usePresence } from '../usePresence';
import { useAwayTitle } from '../useAwayTitle';

let visibility: DocumentVisibilityState = 'visible';
const setVisibility = (next: DocumentVisibilityState) => act(() => {
  visibility = next;
  document.dispatchEvent(new Event('visibilitychange'));
});
const heartbeats = () => socket.emit.mock.calls.filter(([event]) => event === 'presenceHeartbeat').map(([, data]) => data);

describe('a hidden tab', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    visibility = 'visible';
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
    socket.emit.mockClear();
    document.title = 'LexiClash';
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('tells the server at once when it is hidden and when it is back', () => {
    renderHook(() => usePresence());
    setVisibility('hidden');
    act(() => { vi.advanceTimersByTime(8_000); });
    setVisibility('visible');
    expect(heartbeats()).toEqual([{ hidden: false }, { hidden: true }, { hidden: true }, { hidden: false }]);
  });

  it('losing focus while on screen is not hidden', () => {
    renderHook(() => usePresence());
    act(() => { window.dispatchEvent(new Event('blur')); vi.advanceTimersByTime(8_000); });
    expect(heartbeats()).toEqual([{ hidden: false }, { hidden: false }]);
  });

  it('shows the removal warning in the tab title until the player looks', () => {
    renderHook(() => useAwayTitle());
    setVisibility('hidden');
    act(() => handlers.get('afkWarning')?.({ secondsRemaining: 60 }));
    expect(document.title).toBe('hostView.afkWarning 60');
    setVisibility('visible');
    expect(document.title).toBe('LexiClash');
  });
});
