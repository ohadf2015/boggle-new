// @ts-nocheck
import { vi } from 'vitest';

vi.mock('next/server', () => ({
  NextResponse: {
    json: vi.fn((data, init) => ({ data, status: init?.status ?? 200 })),
  },
}));

const mockGetUser = vi.fn();
const mockUpdateEq = vi.fn();
const mockUpdateIs = vi.fn();
const mockWritten = vi.fn();
const mockUpdate = vi.fn();
const mockFrom = vi.fn();

const mockStored = vi.fn();

vi.mock('@/utils/supabase/server', () => ({
  createClient: vi.fn().mockResolvedValue({ auth: { getUser: () => mockGetUser() } }),
}));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({ from: (...args) => mockFrom(...args) }),
}));

import { POST } from '../route';

const NOW_YEAR = new Date().getUTCFullYear();

function makeRequest(body) {
  return { json: () => Promise.resolve(body) } as unknown as Request;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockGetUser.mockResolvedValue({ data: { user: { id: 'uid-1' } }, error: null });
  mockWritten.mockResolvedValue({ data: [{ id: 'uid-1' }], error: null });
  const write = { eq: (...a) => (mockUpdateEq(...a), write), is: (...a) => (mockUpdateIs(...a), write), select: () => mockWritten() };
  mockUpdate.mockImplementation(() => write);
  mockStored.mockResolvedValue({ data: { birth_year: null }, error: null });
  mockFrom.mockImplementation(() => ({
    update: (...a) => mockUpdate(...a),
    select: () => ({ eq: () => ({ single: () => mockStored() }) }),
  }));
});

describe('POST /api/account/age', () => {
  it('returns 401 when not authenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: { message: 'no' } });
    const res = await POST(makeRequest({ birthYear: NOW_YEAR - 30 }));
    expect(res.status).toBe(401);
  });

  it('rejects an out-of-range / garbage birth year', async () => {
    expect((await POST(makeRequest({ birthYear: NOW_YEAR + 5 }))).status).toBe(400);
    expect((await POST(makeRequest({ birthYear: 1900 }))).status).toBe(400);
    expect((await POST(makeRequest({ birthYear: 'nope' }))).status).toBe(400);
    expect((await POST(makeRequest({}))).status).toBe(400);
  });

  it('stores birth_year + age_verified_at and returns the resolved adult tier', async () => {
    const res = await POST(makeRequest({ birthYear: NOW_YEAR - 30 }));
    expect(res.status).toBe(200);
    expect(res.data.tier).toBe('adult');
    expect(res.data.capabilities.publicRoomChat).toBe(true);
    expect(mockFrom).toHaveBeenCalledWith('profiles');
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ birth_year: NOW_YEAR - 30 }),
    );
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ age_verified_at: expect.any(String) }),
    );
    expect(mockUpdateEq).toHaveBeenCalledWith('id', 'uid-1');
  });

  it('returns the restricted child tier for an under-13 birth year', async () => {
    const res = await POST(makeRequest({ birthYear: NOW_YEAR - 9 }));
    expect(res.status).toBe(200);
    expect(res.data.tier).toBe('child');
    expect(res.data.capabilities.publicRoomChat).toBe(false);
    expect(res.data.capabilities.friendMessaging).toBe(false);
  });

  it('a stored child year cannot become an adult one', async () => {
    const birthYear = NOW_YEAR - 30;
    mockStored.mockResolvedValue({ data: { birth_year: NOW_YEAR - 9 }, error: null });
    expect((await POST(makeRequest({ birthYear }))).status).toBe(403);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('a stored child year can still be corrected to another child year', async () => {
    mockStored.mockResolvedValue({ data: { birth_year: NOW_YEAR - 9 }, error: null });
    expect((await POST(makeRequest({ birthYear: NOW_YEAR - 10 }))).status).toBe(200);
  });

  it('a stored adult year can become a child one', async () => {
    mockStored.mockResolvedValue({ data: { birth_year: NOW_YEAR - 30 }, error: null });
    const res = await POST(makeRequest({ birthYear: NOW_YEAR - 9 }));
    expect([res.status, res.data.tier]).toEqual([200, 'child']);
  });

  it('writes only over the year it read', async () => {
    await POST(makeRequest({ birthYear: NOW_YEAR - 30 }));
    expect(mockUpdateIs).toHaveBeenCalledWith('birth_year', null);

    mockStored.mockResolvedValue({ data: { birth_year: NOW_YEAR - 40 }, error: null });
    await POST(makeRequest({ birthYear: NOW_YEAR - 30 }));
    expect(mockUpdateEq).toHaveBeenCalledWith('birth_year', NOW_YEAR - 40);
  });

  it('reports a conflict when the year changed in between', async () => {
    mockWritten.mockResolvedValue({ data: [], error: null });
    expect((await POST(makeRequest({ birthYear: NOW_YEAR - 30 }))).status).toBe(409);
  });

  it('writes nothing when the stored year cannot be read', async () => {
    mockStored.mockResolvedValue({ data: null, error: { message: 'db down' } });
    expect((await POST(makeRequest({ birthYear: NOW_YEAR - 30 }))).status).toBe(500);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('returns 500 when the DB update fails', async () => {
    mockWritten.mockResolvedValue({ data: null, error: { message: 'db down' } });
    const res = await POST(makeRequest({ birthYear: NOW_YEAR - 30 }));
    expect(res.status).toBe(500);
  });
});
