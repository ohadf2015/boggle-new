import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const generateContent = vi.fn(async () => ({ candidates: [{ content: { parts: [{ text: '{"words":[]}' }] } }] }));
vi.mock('@/app/api/education/lesson-enrich/generate', () => ({
  getAi: async () => ({ models: { generateContent } }),
  withTimeout: <T,>(p: Promise<T>) => p,
}));
vi.mock('@/lib/ai-service/validation', () => ({ withRetry: <T,>(fn: () => Promise<T>) => fn() }));

import { generateAiListText } from '../generate';

describe('generateAiListText model', () => {
  beforeEach(() => generateContent.mockClear());
  afterEach(() => { delete process.env.AI_LIST_MODEL; delete process.env.VERTEX_AI_MODEL; });

  it('Given the app runs a slow reasoning model, When a teacher asks for a list, Then the list uses the fast list model so it answers inside the timeout', async () => {
    process.env.VERTEX_AI_MODEL = 'gemini-2.5-pro';
    await generateAiListText('p');
    expect(generateContent).toHaveBeenCalledWith(expect.objectContaining({ model: 'gemini-3.5-flash-lite' }));
  });

  it('Given AI_LIST_MODEL is set, Then it wins', async () => {
    process.env.AI_LIST_MODEL = 'gemini-3.5-flash';
    await generateAiListText('p');
    expect(generateContent).toHaveBeenCalledWith(expect.objectContaining({ model: 'gemini-3.5-flash' }));
  });
});
