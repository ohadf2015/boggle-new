// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

const loadSentry = vi.fn(() => new Promise(() => {}));
vi.mock('../sentryLazy', () => ({ loadSentry }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  loadSentry.mockClear();
});

async function installed() {
  vi.stubEnv('NODE_ENV', 'production');
  const { initConsoleOverride } = await import('../consoleOverride');
  initConsoleOverride();
}

describe('console override in production', () => {
  it('does not load the Sentry SDK for the PostHog bot-user-agent warning lab tools trigger', async () => {
    await installed();
    console.warn('[PostHog.js] Events are being dropped because the user agent looks like a bot. Set `opt_out_useragent_filter: true`');
    expect(loadSentry).not.toHaveBeenCalled();
  });

  it('still loads it for a real warning', async () => {
    await installed();
    console.warn('something actually broke');
    expect(loadSentry).toHaveBeenCalledTimes(1);
  });
});
