import { describe, expect, it } from 'vitest';
import { EVENT_THEMES, pickEventTheme, type EventOverride } from '../eventThemes';

const day = (n: number) => new Date(Date.UTC(2026, 11, 1 + n)).toISOString().slice(0, 10);

describe('pickEventTheme', () => {
  it('gives the same theme for the same day, whoever asks', () => {
    expect(pickEventTheme('2026-12-03')).toBe(pickEventTheme('2026-12-03'));
  });

  it('never repeats yesterday', () => {
    for (let i = 1; i < 120; i += 1) {
      expect(pickEventTheme(day(i)).id).not.toBe(pickEventTheme(day(i - 1)).id);
    }
  });

  it('uses most of the wardrobe over two months', () => {
    const seen = new Set(Array.from({ length: 60 }, (_, i) => pickEventTheme(day(i)).id));
    expect(seen.size).toBeGreaterThanOrEqual(Math.floor(EVENT_THEMES.length * 0.75));
  });

  it('lets a dated override (a holiday) take the day', () => {
    const holiday: EventOverride = { from: '2026-12-24', to: '2026-12-26', theme: { id: 'xmas', art: '/x.webp', bg: 'bg-neo-red', width: 1, height: 1 } };
    expect(pickEventTheme('2026-12-25', [holiday]).id).toBe('xmas');
    expect(pickEventTheme('2026-12-27', [holiday]).id).not.toBe('xmas');
  });

  it('never paints the home orange', () => {
    expect(EVENT_THEMES.filter((t) => t.bg === 'bg-neo-orange')).toEqual([]);
  });

  it('falls back to the first theme for an unreadable date', () => {
    expect(pickEventTheme('')).toBe(EVENT_THEMES[0]);
  });

  it('paints every theme with a neo token and a sized sprite', () => {
    for (const theme of EVENT_THEMES) {
      expect(theme.bg).toMatch(/^bg-neo-/);
      expect(theme.art).toMatch(/^\/mascot\/event\/[a-z]+\.webp$/);
      expect(theme.width * theme.height).toBeGreaterThan(0);
    }
  });

  it('holds a wardrobe of at least thirty costumes, each a real small file', async () => {
    const { existsSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    expect(EVENT_THEMES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(EVENT_THEMES.map((t) => t.id)).size).toBe(EVENT_THEMES.length);
    for (const theme of EVENT_THEMES) {
      const file = join(process.cwd(), 'public', theme.art);
      expect(existsSync(file), theme.art).toBe(true);
      expect(statSync(file).size, theme.art).toBeLessThan(60 * 1024);
    }
  });
});
