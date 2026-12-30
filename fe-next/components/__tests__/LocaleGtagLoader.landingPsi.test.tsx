/**
 * Landing (`/` / `/en`) is the mobile PSI surface. gtag.js is ~155KiB br /
 * ~450KiB parsed — the same weight class as the deleted AdSense loader.
 * Scroll + 3s bounce fallback let PageSpeed pull it into the load window.
 * Landing must use the same pointer-only / no-fallback gate as game routes.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, act } from '@testing-library/react';
import { SCROLL_QUIET_MS } from '@/lib/perf/runWhenScrollSettles';

const GA4_SRC = 'https://www.googletagmanager.com/gtag/js?id=G-7VLG16BJQH';
const scriptsFor = () =>
  Array.from(document.querySelectorAll('script')).filter((s) => s.getAttribute('src') === GA4_SRC);
const settle = () => act(() => { vi.advanceTimersByTime(SCROLL_QUIET_MS + 50); });

const pathnameRef = vi.hoisted(() => ({ current: '/' }));
vi.mock('next/navigation', () => ({
  usePathname: () => pathnameRef.current,
}));

import { LocaleGtagLoader } from '@/components/LocaleGtagLoader';

describe('LocaleGtagLoader landing PSI gate', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    pathnameRef.current = '/';
    scriptsFor().forEach((s) => s.remove());
  });
  afterEach(() => {
    vi.useRealTimers();
    scriptsFor().forEach((s) => s.remove());
  });

  it.each(['/', '/en', '/he'])('does not inject gtag.js on 3s fallback or scroll for %s', (path) => {
    pathnameRef.current = path;
    render(<LocaleGtagLoader />);
    act(() => { vi.advanceTimersByTime(10_000); });
    settle();
    expect(scriptsFor()).toHaveLength(0);
    act(() => { window.dispatchEvent(new Event('scroll')); });
    settle();
    expect(scriptsFor()).toHaveLength(0);
    act(() => { window.dispatchEvent(new Event('pointermove')); });
    settle();
    expect(scriptsFor()).toHaveLength(0);
  });

  it('injects gtag.js on pointerdown on the landing path', () => {
    pathnameRef.current = '/en';
    render(<LocaleGtagLoader />);
    act(() => { window.dispatchEvent(new Event('pointerdown')); });
    settle();
    expect(scriptsFor()).toHaveLength(1);
    expect(scriptsFor()[0].async).toBe(true);
  });

  describe('an address that holds a code', () => {
    const off = () => (window as unknown as Record<string, unknown>)['ga-disable-G-7VLG16BJQH'];
    const goTo = (path: string) => window.history.pushState({}, '', path);
    afterEach(() => {
      goTo('/');
      delete (window as unknown as Record<string, unknown>)['ga-disable-G-7VLG16BJQH'];
    });
    const SECRET = ['/join/ABC123', '/he/report/TOKEN', '/join?code=ABCD', '/en/multiplayer?room=ABCD'];

    it.each(SECRET)('the tag does not load on %s, and does on the next page', (path) => {
      pathnameRef.current = '/en/blog';
      goTo(path);
      render(<LocaleGtagLoader />);
      act(() => { window.dispatchEvent(new Event('pointerdown')); vi.advanceTimersByTime(10_000); });
      settle();
      expect(scriptsFor()).toHaveLength(0);
      goTo('/en/blog');
      act(() => { vi.advanceTimersByTime(3_000); });
      settle();
      expect(scriptsFor()).toHaveLength(1);
      expect(off()).toBeUndefined();
    });

    it.each(SECRET)('a loaded tag is off before the move to %s, and stays off after it', (path) => {
      pathnameRef.current = '/en/blog';
      let atMove: unknown;
      const native = window.history.pushState;
      window.history.pushState = function (...args) { atMove = off(); return native.apply(window.history, args); };
      const { unmount } = render(<LocaleGtagLoader />);
      act(() => { window.dispatchEvent(new Event('pointerdown')); });
      settle();
      goTo('/en/play');
      expect(atMove).toBeUndefined();
      goTo(path);
      expect(atMove).toBe(true);
      goTo('/en/daily');
      expect(off()).toBe(true);
      unmount();
      window.history.pushState = native;
    });

    it('a plain ?join=1 flag is not a code', () => {
      pathnameRef.current = '/en/education/classroom-game';
      goTo('/en/education/classroom-game?join=1');
      render(<LocaleGtagLoader />);
      act(() => { vi.advanceTimersByTime(3_000); });
      settle();
      expect(scriptsFor()).toHaveLength(1);
    });
  });

  it('waits for the next page while a sign-in returns, whose address holds a sign-in value', () => {
    pathnameRef.current = '/en/auth/callback';
    const { rerender } = render(<LocaleGtagLoader />);
    act(() => { window.dispatchEvent(new Event('pointerdown')); vi.advanceTimersByTime(10_000); });
    settle();
    expect(scriptsFor()).toHaveLength(0);
    pathnameRef.current = '/en/education';
    rerender(<LocaleGtagLoader />);
    act(() => { vi.advanceTimersByTime(3_000); });
    settle();
    expect(scriptsFor()).toHaveLength(1);
  });

  it('still uses the 3s bounce fallback on a non-landing content route', () => {
    pathnameRef.current = '/en/blog';
    render(<LocaleGtagLoader />);
    act(() => { vi.advanceTimersByTime(3_000); });
    settle();
    expect(scriptsFor()).toHaveLength(1);
  });

  it('source-wires isLandingPath so a future edit cannot drop the landing gate', () => {
    const src = readFileSync(resolve(__dirname, '../LocaleGtagLoader.tsx'), 'utf8');
    expect(src).toContain('isLandingPath');
    expect(src).toMatch(/isHeavyGamePath\(pathname\)\s*\|\|\s*isLandingPath\(pathname\)/);
  });
});
