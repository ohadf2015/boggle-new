import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DAILY_WAVES } from '@/shared/v2/daily';
import { WAVES } from '@/shared/v2/blast/run';
import { MAX_SEATS } from '@/shared/v2/types';

vi.mock('next/image', () => ({ default: ({ src, alt }: { src: string; alt: string }) => <span role="img" aria-label={alt} data-src={src} /> }));
vi.mock('@/components/ui/LinkPendingMark', () => ({ LinkPendingMark: () => null }));

import Page, { generateMetadata } from '../page';

const params = (locale: string) => ({ params: Promise.resolve({ locale }) });
afterEach(cleanup);

describe('/blast-3d', () => {
  it('is indexed in the two languages the game has, each on its own address', async () => {
    for (const locale of ['en', 'he']) {
      const m = await generateMetadata(params(locale));
      expect(m.robots).toMatchObject({ index: true, follow: true });
      expect(m.alternates?.canonical).toBe(`https://www.lexiclash.live/${locale}/blast-3d`);
    }
    const ja = await generateMetadata(params('ja'));
    expect(ja.robots).toMatchObject({ index: false, follow: true });
    expect(ja.alternates?.canonical).toBe('https://www.lexiclash.live/en/blast-3d');
  });

  it.each(['en', 'he'])('leads to the daily and to a room, with pictures that exist (%s)', async (locale) => {
    render(await Page(params(locale)));
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(links).toContain(`/${locale}/v2?daily=run`);
    expect(links).toContain(`/${locale}/v2?game=blast`);
    for (const img of screen.getAllByRole('img')) if (img.dataset.src) expect(existsSync(join(process.cwd(), 'public', img.dataset.src)), img.dataset.src).toBe(true);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('says what is true of the game', () => {
    expect(DAILY_WAVES).toBe(6);
    expect(WAVES.slice(0, DAILY_WAVES).filter((w) => w.kind === 'boss')).toHaveLength(2);
    expect(WAVES[2].tricks).toEqual(['stones']);
    expect(WAVES[5].tricks).toEqual(['long']);
    expect(MAX_SEATS).toBe(8);
  });
});
