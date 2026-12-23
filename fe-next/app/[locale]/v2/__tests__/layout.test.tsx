import { afterEach, describe, expect, it, vi } from 'vitest';

const isAdminSession = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth/isAdminSession', () => ({ isAdminSession }));
vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('NOT_FOUND'); } }));

import V2Layout, { metadata } from '../layout';

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe('who can open v2', () => {
  it('is open to everybody, without asking who they are', async () => {
    isAdminSession.mockResolvedValue(false);
    await expect(V2Layout({ children: 'game' })).resolves.toBe('game');
    expect(isAdminSession).not.toHaveBeenCalled();
  });
  it('does not exist for anybody but an admin once we close it', async () => {
    vi.stubEnv('V2_CLOSED', '1');
    isAdminSession.mockResolvedValue(false);
    await expect(V2Layout({ children: 'game' })).rejects.toThrow('NOT_FOUND');
    isAdminSession.mockResolvedValue(true);
    await expect(V2Layout({ children: 'game' })).resolves.toBe('game');
  });
  it('asks search engines to stay away as well', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
