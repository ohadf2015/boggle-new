import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '../../proxy';

const policy = async (path: string) =>
  (await proxy(new NextRequest(`https://www.lexiclash.live${path}`))).headers.get('referrer-policy');

describe('referrer policy', () => {
  it('a page holding a sign-in link passes on the site name only', async () => {
    expect(await policy('/he/auth/callback?token_hash=x&type=email')).toBe('strict-origin');
    expect(await policy('/he/teacher')).toBe('strict-origin-when-cross-origin');
  });
});
