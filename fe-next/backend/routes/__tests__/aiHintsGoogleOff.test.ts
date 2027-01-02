import { afterEach, describe, expect, it, vi } from 'vitest';

const CREDENTIALS = JSON.stringify({ project_id: 'p', private_key: 'k', client_email: 'e@p.test' });

const loadModel = async (on: boolean) => {
  vi.resetModules();
  vi.stubEnv('GOOGLE_CREDENTIALS_JSON', CREDENTIALS);
  vi.doMock('@/lib/ai-service/googleAiSwitch', () => ({ GOOGLE_AI_ON: on }));
  const { getGeminiModel } = await import('../aiHintsAI');
  return getGeminiModel();
};

describe('Word Hunt hints and the Google AI switch', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.doUnmock('@/lib/ai-service/googleAiSwitch');
  });

  it('Given Google AI is off, When credentials are still set, Then no model is built and hints stay letter-based', async () => {
    expect(await loadModel(false)).toBeNull();
  });

  it('Given Google AI is on and credentials are set, Then the model is built', async () => {
    expect(await loadModel(true)).not.toBeNull();
  });
});
