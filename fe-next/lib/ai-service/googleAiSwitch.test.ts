import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const load = async (on: boolean) => {
  vi.resetModules();
  vi.doMock('@/lib/ai-service/googleAiSwitch', () => ({ GOOGLE_AI_ON: on }));
  const [{ PLAN_MATRIX_ROWS }, { PLAN_TABLE_ROWS }] = await Promise.all([
    import('@/lib/education/planMatrix'),
    import('@/lib/education/proFeatures'),
  ]);
  return { matrix: PLAN_MATRIX_ROWS.map((r) => r.key), table: PLAN_TABLE_ROWS.map((r) => r.id) };
};

describe('GOOGLE_AI_ON and the plan pages', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.doUnmock('@/lib/ai-service/googleAiSwitch'));

  it('Given Google AI is off, When the plans are listed, Then AI word lists are not sold', async () => {
    const { matrix, table } = await load(false);
    expect(matrix).not.toContain('aiListsPerMonth');
    expect(table).not.toContain('aiLists');
    expect(matrix).toContain('certificates');
    expect(table).toContain('certificates');
  });

  it('Given Google AI is on, When the plans are listed, Then the AI word list row is back', async () => {
    const { matrix, table } = await load(true);
    expect(matrix).toContain('aiListsPerMonth');
    expect(table).toContain('aiLists');
  });
});
