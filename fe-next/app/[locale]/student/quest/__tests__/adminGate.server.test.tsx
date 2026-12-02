import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('@/lib/auth/isAdminSession', () => ({ isAdminSession: vi.fn() }));
vi.mock('../PageClient', () => ({ default: () => 'QUEST' }));
vi.mock('../preview/PreviewClient', () => ({ default: () => 'QUEST_PREVIEW' }));

import QuestPage from '../page';
import QuestPreviewPage from '../preview/page';
import { isAdminSession } from '@/lib/auth/isAdminSession';

const asAdmin = (v: boolean) => (isAdminSession as ReturnType<typeof vi.fn>).mockResolvedValue(v);

describe('word quest is an admin-only beta', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.unstubAllEnvs());

  it('a non-admin gets a 404 on the quest', async () => {
    asAdmin(false);
    await expect(QuestPage()).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('an admin gets the quest', async () => {
    asAdmin(true);
    await expect(QuestPage()).resolves.toBeTruthy();
  });

  it('in production a non-admin gets a 404 on the preview, an admin gets it', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    asAdmin(false);
    await expect(QuestPreviewPage()).rejects.toThrow('NEXT_NOT_FOUND');
    asAdmin(true);
    await expect(QuestPreviewPage()).resolves.toBeTruthy();
  });
});
