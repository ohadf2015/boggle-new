import { getImageProps } from 'next/image';
import { preload } from 'react-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ACADEMY_MAP_SIZES, academyMapSrc } from '@/components/student/academy/academyMapArt';

let cookieNames: string[] = [];
vi.mock('next/headers', () => ({
  cookies: async () => ({ getAll: () => cookieNames.map((name) => ({ name, value: 'x' })) }),
}));
vi.mock('react-dom', async (importOriginal) => ({ ...(await importOriginal<typeof import('react-dom')>()), preload: vi.fn() }));
vi.mock('../PageClient', () => ({ default: () => null }));

import StudentPage from '../page';

const hubImage = (art: 'portrait' | 'landscape') =>
  getImageProps({ src: academyMapSrc(art), alt: '', fill: true, sizes: ACADEMY_MAP_SIZES }).props;

describe('student page — map art preload', () => {
  beforeEach(() => {
    cookieNames = [];
    vi.mocked(preload).mockClear();
  });

  it('Given a session cookie, Then both map arts are preloaded by orientation with the hub image srcset', async () => {
    cookieNames = ['sb-abc-auth-token'];
    await StudentPage();
    expect(preload).toHaveBeenCalledTimes(2);
    for (const [art, media] of [['portrait', '(orientation: portrait)'], ['landscape', '(orientation: landscape)']] as const) {
      const { src, srcSet } = hubImage(art);
      expect(preload).toHaveBeenCalledWith(src, { as: 'image', imageSrcSet: srcSet, imageSizes: ACADEMY_MAP_SIZES, media });
    }
  });

  it('Given no session cookie (bounced to join), Then no map art is preloaded', async () => {
    await StudentPage();
    expect(preload).not.toHaveBeenCalled();
  });
});
