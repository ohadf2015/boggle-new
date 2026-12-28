import { afterEach, describe, expect, it, vi } from 'vitest';

const redirect = vi.hoisted(() => vi.fn((to: string) => { throw new Error(to); }));
vi.mock('next/navigation', () => ({ redirect }));

import Page from '../page';

const open = (locale: string) => Page({ params: Promise.resolve({ locale }) });
afterEach(() => vi.unstubAllEnvs());

describe('/daily/blast-3d', () => {
  it('opens the daily game where it can be played', async () => {
    await expect(open('he')).rejects.toThrow('/he/v2?daily=run');
  });
  it('leads to Word Hunt in the other languages', async () => {
    await expect(open('ja')).rejects.toThrow('/ja/daily/word-hunt');
  });
  it('leads to Word Hunt while the 3D games are closed', async () => {
    vi.stubEnv('V2_CLOSED', '1');
    await expect(open('en')).rejects.toThrow('/en/daily/word-hunt');
  });
});
