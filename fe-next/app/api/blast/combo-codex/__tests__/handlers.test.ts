import { expect, it, vi } from 'vitest';
import { handlePostComboCodex, type ComboCodexSupabase } from '../_handlers';

it('keeps only known combos', async () => {
  const upsert = vi.fn(async (_row: Record<string, unknown>) => ({ error: null }));
  const db = {
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: { discovered_combos: ['gold_special'] }, error: null }) }) }),
      upsert,
    }),
  } as unknown as ComboCodexSupabase;
  await handlePostComboCodex('me', { discoveredCombos: ['bomb_bomb', 'x'.repeat(5000), 7, {}] }, db);
  expect(upsert.mock.calls[0][0].discovered_combos).toEqual(['gold_special', 'bomb_bomb']);
});
