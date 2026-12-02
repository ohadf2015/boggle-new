import { describe, it, expect } from 'vitest';
import { resolveBossForTeacher } from '../bossEntitlement';

const lookup = async () => ({ row: null });

describe('word siege beta gate', () => {
  it('arms only for an admin teacher', async () => {
    expect(await resolveBossForTeacher('a', 'wordSiege', { lookup, isAdmin: async () => true })).toBe('wordSiege');
    expect(await resolveBossForTeacher('t', 'wordSiege', { lookup, isAdmin: async () => false })).toBeUndefined();
  });
  it('fails closed when the lookup breaks', async () => {
    expect(await resolveBossForTeacher('t', 'wordSiege', { lookup, isAdmin: async () => { throw new Error('down'); } })).toBeUndefined();
  });
});
