// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useGoToRoom } from '../useGoToRoom';

const nav = vi.hoisted(() => ({ push: vi.fn() }));
const assign = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: nav.push })}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'he', t: (k: string) => k }) }));

const origin = window.location.origin;
const at = (pathname: string) => vi.stubGlobal('location', { href: origin + pathname, pathname, assign });

describe('useGoToRoom', () => {
  beforeEach(() => {
    nav.push.mockClear();
    assign.mockClear();
    sessionStorage.clear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(['/he/friends', '/he/multiplayer'])('Given I left a room earlier, When I join from %s, Then the old exit no longer cancels the new room', (pathname) => {
    at(pathname);
    sessionStorage.setItem('boggle_intentional_exit', '1');
    renderHook(() => useGoToRoom()).result.current('ROOM1');
    expect(sessionStorage.getItem('boggle_intentional_exit')).toBeNull();
    expect([...nav.push.mock.calls, ...assign.mock.calls]).toEqual([['/he/multiplayer?room=ROOM1']]);
  });
});
