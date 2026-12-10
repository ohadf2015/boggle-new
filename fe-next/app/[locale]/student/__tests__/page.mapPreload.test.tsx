import { renderToStaticMarkup } from 'react-dom/server';
import { getImageProps } from 'next/image';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ACADEMY_MAP_SIZES, academyMapSrc } from '@/components/student/academy/academyMapArt';

let cookieNames: string[] = [];
vi.mock('next/headers', () => ({
  cookies: async () => ({ getAll: () => cookieNames.map((name) => ({ name, value: 'x' })) }),
}));
vi.mock('../PageClient', () => ({ default: () => <div data-testid="student-client" /> }));

import StudentPage from '../page';

const hubSrcSet = (art: 'portrait' | 'landscape') =>
  getImageProps({ src: academyMapSrc(art), alt: '', fill: true, sizes: ACADEMY_MAP_SIZES }).props.srcSet!;

describe('student page — map art preload', () => {
  beforeEach(() => {
    cookieNames = [];
  });

  it('Given a session cookie, Then both map arts are preloaded by orientation with the hub image srcset', async () => {
    cookieNames = ['sb-abc-auth-token'];
    const html = renderToStaticMarkup(await StudentPage());
    const links = [...html.matchAll(/<link[^>]*rel="preload"[^>]*>/g)].map((m) => m[0]);
    expect(links).toHaveLength(2);
    for (const [art, media] of [['portrait', '(orientation: portrait)'], ['landscape', '(orientation: landscape)']] as const) {
      const link = links.find((l) => l.includes(`media="${media}"`))!;
      expect(link).toContain('as="image"');
      expect(link).toContain(`imageSizes="${ACADEMY_MAP_SIZES}"`);
      expect(link).toContain(`imageSrcSet="${hubSrcSet(art).replace(/&/g, '&amp;')}"`);
    }
  });

  it('Given no session cookie (bounced to join), Then no map art is preloaded', async () => {
    const html = renderToStaticMarkup(await StudentPage());
    expect(html).not.toContain('rel="preload"');
  });
});
