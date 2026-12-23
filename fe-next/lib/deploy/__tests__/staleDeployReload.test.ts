// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  isCrawlerUserAgent,
  isChunkLoadError,
  shouldReloadForStaleDeploy,
  shouldReloadForMissingChunk,
  recoverFromStaleChunk,
  hardNavigateCacheBust,
  stripChunkReloadParam,
  CHUNK_RECOVERY_GUARD_KEY,
  CHUNK_RELOAD_PARAM,
} from '../staleDeployReload';

describe('isChunkLoadError', () => {
  it('matches the ChunkLoadError error name', () => {
    expect(isChunkLoadError('ChunkLoadError', 'whatever')).toBe(true);
  });

  it('matches "Loading chunk N failed" messages', () => {
    expect(isChunkLoadError('Error', 'Loading chunk 482 failed.')).toBe(true);
  });

  it('matches dynamic-import rejection messages from next/dynamic', () => {
    expect(
      isChunkLoadError('TypeError', 'Failed to fetch dynamically imported module: https://x/_next/static/chunks/abc.js'),
    ).toBe(true);
  });

  it('matches a stale _next/static/chunks asset url', () => {
    expect(isChunkLoadError(undefined, 'GET /_next/static/chunks/09jwx121_zavy.js 404')).toBe(true);
  });

  it('matches the CommonJS "module is not defined" ReferenceError', () => {
    expect(isChunkLoadError('ReferenceError', 'module is not defined')).toBe(true);
  });

  it('does NOT match unrelated runtime errors', () => {
    expect(isChunkLoadError('TypeError', "Cannot read properties of undefined (reading 'x')")).toBe(false);
  });

  it('does NOT match a bare "failed to fetch" with no chunk/module context', () => {
    expect(isChunkLoadError('TypeError', 'Failed to fetch')).toBe(false);
  });
});

describe('shouldReloadForStaleDeploy', () => {
  it('reloads when client and server build times differ', () => {
    expect(
      shouldReloadForStaleDeploy({ clientBuildTime: 'A', serverBuildTime: 'B', alreadyReloaded: false }),
    ).toBe(true);
  });

  it('does not reload when build times match (genuine error on a fresh build)', () => {
    expect(
      shouldReloadForStaleDeploy({ clientBuildTime: 'A', serverBuildTime: 'A', alreadyReloaded: false }),
    ).toBe(false);
  });

  it('does not reload when a build time is missing (fail-safe on uncertainty)', () => {
    expect(
      shouldReloadForStaleDeploy({ clientBuildTime: undefined, serverBuildTime: 'B', alreadyReloaded: false }),
    ).toBe(false);
    expect(
      shouldReloadForStaleDeploy({ clientBuildTime: 'A', serverBuildTime: undefined, alreadyReloaded: false }),
    ).toBe(false);
  });

  it('does not reload when already reloaded once (loop backstop)', () => {
    expect(
      shouldReloadForStaleDeploy({ clientBuildTime: 'A', serverBuildTime: 'B', alreadyReloaded: true }),
    ).toBe(false);
  });
});

describe('shouldReloadForMissingChunk', () => {
  it('reloads when the guard is clear', () => {
    expect(shouldReloadForMissingChunk({ alreadyReloaded: false })).toBe(true);
  });

  it('does not reload when already reloaded', () => {
    expect(shouldReloadForMissingChunk({ alreadyReloaded: true })).toBe(false);
  });
});

describe('recoverFromStaleChunk', () => {
  const baseDeps = () => ({
    clientBuildTime: 'CLIENT',
    fetchServerBuildTime: vi.fn(async () => 'SERVER'),
    getGuard: vi.fn(() => false),
    setGuard: vi.fn(),
    clearCachesAndReload: vi.fn(async () => {}),
  });

  it('reloads once on a stale deploy (version mismatch) when force is off', async () => {
    const deps = { ...baseDeps(), forceOnChunkFailure: false };
    const did = await recoverFromStaleChunk(deps);
    expect(did).toBe(true);
    expect(deps.setGuard).toHaveBeenCalledOnce();
    expect(deps.clearCachesAndReload).toHaveBeenCalledOnce();
  });

  it('does NOT reload when build times match and force is off', async () => {
    const deps = {
      ...baseDeps(),
      forceOnChunkFailure: false,
      fetchServerBuildTime: vi.fn(async () => 'CLIENT'),
    };
    const did = await recoverFromStaleChunk(deps);
    expect(did).toBe(false);
    expect(deps.clearCachesAndReload).not.toHaveBeenCalled();
  });

  it('DOES reload when build times match but forceOnChunkFailure is true (CDN/SWR hole)', async () => {
    const deps = {
      ...baseDeps(),
      forceOnChunkFailure: true,
      fetchServerBuildTime: vi.fn(async () => 'CLIENT'),
    };
    const did = await recoverFromStaleChunk(deps);
    expect(did).toBe(true);
    expect(deps.clearCachesAndReload).toHaveBeenCalledOnce();
    // Version fetch is skipped entirely in the force path.
    expect(deps.fetchServerBuildTime).not.toHaveBeenCalled();
  });

  it('defaults forceOnChunkFailure to true (chunk 2703 hot after #893/#935)', async () => {
    const deps = {
      ...baseDeps(),
      fetchServerBuildTime: vi.fn(async () => 'CLIENT'),
    };
    const did = await recoverFromStaleChunk(deps);
    expect(did).toBe(true);
    expect(deps.clearCachesAndReload).toHaveBeenCalledOnce();
  });

  it('does NOT reload when the version fetch fails and force is off', async () => {
    const deps = {
      ...baseDeps(),
      forceOnChunkFailure: false,
      fetchServerBuildTime: vi.fn(async () => {
        throw new Error('network down');
      }),
    };
    const did = await recoverFromStaleChunk(deps);
    expect(did).toBe(false);
    expect(deps.clearCachesAndReload).not.toHaveBeenCalled();
  });

  it('does NOT reload (or re-fetch) when the guard is already set', async () => {
    const deps = { ...baseDeps(), getGuard: vi.fn(() => true) };
    const did = await recoverFromStaleChunk(deps);
    expect(did).toBe(false);
    expect(deps.fetchServerBuildTime).not.toHaveBeenCalled();
    expect(deps.clearCachesAndReload).not.toHaveBeenCalled();
  });

  it('exposes the shared guard key reused across error boundaries', () => {
    expect(CHUNK_RECOVERY_GUARD_KEY).toBe('chunk_error_refresh');
  });
});

describe('hardNavigateCacheBust / stripChunkReloadParam', () => {
  const originalLocation = window.location;
  const originalHistory = window.history;

  beforeEach(() => {
    const replace = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        href: 'https://lexiclash.live/en/daily?x=1',
        reload: vi.fn(),
        replace,
      },
    });
    Object.defineProperty(window, 'history', {
      configurable: true,
      value: {
        state: null,
        replaceState: vi.fn(),
      },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', { configurable: true, value: originalLocation });
    Object.defineProperty(window, 'history', { configurable: true, value: originalHistory });
  });

  it('navigates with a cache-busting query param instead of bare reload', () => {
    hardNavigateCacheBust(() => 12345);
    expect(window.location.replace).toHaveBeenCalledOnce();
    const dest = String((window.location.replace as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0]);
    expect(dest).toContain(`${CHUNK_RELOAD_PARAM}=12345`);
    expect(dest).toContain('x=1');
    expect(window.location.reload).not.toHaveBeenCalled();
  });

  it('never puts an unused sign-in token back in the address', () => {
    (window as { __lcEmailLink?: unknown }).__lcEmailLink = { tokenHash: 'pkce_abc', type: 'email' };
    hardNavigateCacheBust(() => 1);
    delete (window as { __lcEmailLink?: unknown }).__lcEmailLink;
    expect(String((window.location.replace as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0])).not.toContain('pkce_abc');
  });

  it('strips the recovery param from the address bar after a clean boot', () => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        href: `https://lexiclash.live/en?${CHUNK_RELOAD_PARAM}=99&keep=1`,
        reload: vi.fn(),
        replace: vi.fn(),
      },
    });
    stripChunkReloadParam();
    expect(window.history.replaceState).toHaveBeenCalledOnce();
    const next = (window.history.replaceState as unknown as ReturnType<typeof vi.fn>).mock.calls[0][2];
    expect(next).toBe('/en?keep=1');
    expect(String(next)).not.toContain(CHUNK_RELOAD_PARAM);
  });

  it('no-ops strip when the param is absent', () => {
    stripChunkReloadParam();
    expect(window.history.replaceState).not.toHaveBeenCalled();
  });
});

describe('activateWaitingServiceWorkers / claimChunkRecoveryGuard (t_9cc3561f)', () => {
  const originalSW = navigator.serviceWorker;

  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_BUILD_TIME', 'build-A');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: originalSW,
    });
    sessionStorage.clear();
  });

  it('posts SKIP_WAITING to waiting workers and calls update()', async () => {
    const { activateWaitingServiceWorkers, SW_SKIP_WAITING_MESSAGE } = await import('../staleDeployReload');
    const postMessage = vi.fn();
    const update = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistrations: async () => [
          { update, waiting: { postMessage }, installing: null, active: null },
        ],
      },
    });
    await activateWaitingServiceWorkers();
    expect(update).toHaveBeenCalledOnce();
    expect(postMessage).toHaveBeenCalledWith(SW_SKIP_WAITING_MESSAGE);
  });

  it('claimChunkRecoveryGuard is one-shot per build', async () => {
    const { claimChunkRecoveryGuard, clearChunkRecoveryGuard, CHUNK_RECOVERY_GUARD_KEY } =
      await import('../staleDeployReload');
    clearChunkRecoveryGuard();
    expect(claimChunkRecoveryGuard()).toBe(true);
    expect(sessionStorage.getItem(CHUNK_RECOVERY_GUARD_KEY)).toBe('build-A');
    expect(claimChunkRecoveryGuard()).toBe(false);
    clearChunkRecoveryGuard();
    expect(claimChunkRecoveryGuard()).toBe(true);
    clearChunkRecoveryGuard();
  });

  it('Given a reload already ran for an older build, When a newer build fails, Then it can claim once more and replaces the old mark', async () => {
    const { claimChunkRecoveryGuard, clearChunkRecoveryGuard, CHUNK_RELOAD_WINDOW_MARK } = await import('../staleDeployReload');
    clearChunkRecoveryGuard();
    expect(claimChunkRecoveryGuard()).toBe(true);
    vi.stubEnv('NEXT_PUBLIC_BUILD_TIME', 'build-B');
    expect(claimChunkRecoveryGuard()).toBe(true);
    expect(claimChunkRecoveryGuard()).toBe(false);
    expect(window.name).toBe(`${CHUNK_RELOAD_WINDOW_MARK}@build-B;`);
    clearChunkRecoveryGuard();
  });

  it('Given the build id is unknown, Then the guard never claims a reload', async () => {
    const { claimChunkRecoveryGuard, clearChunkRecoveryGuard, chunkReloadAlreadyHappened } = await import('../staleDeployReload');
    clearChunkRecoveryGuard();
    vi.stubEnv('NEXT_PUBLIC_BUILD_TIME', '');
    expect(chunkReloadAlreadyHappened()).toBe(true);
    expect(claimChunkRecoveryGuard()).toBe(false);
  });
  function blockStorage(): () => void {
    const real = window.sessionStorage;
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get: () => {
        throw new Error('blocked');
      },
    });
    return () => Object.defineProperty(window, 'sessionStorage', { configurable: true, value: real });
  }

  it('Given sessionStorage throws, When the page reloads after the first claim, Then the fresh page cannot claim again', async () => {
    (await import('../staleDeployReload')).clearChunkRecoveryGuard();
    const restore = blockStorage();
    try {
      const first = await import('../staleDeployReload');
      expect(first.claimChunkRecoveryGuard()).toBe(true);
      vi.resetModules();
      const afterReload = await import('../staleDeployReload');
      expect(afterReload.claimChunkRecoveryGuard()).toBe(false);
      expect(afterReload.chunkReloadAlreadyHappened()).toBe(true);
    } finally {
      restore();
      (await import('../staleDeployReload')).clearChunkRecoveryGuard();
    }
  });

  it('Given the address already carries the recovery param, When the guard is claimed, Then it reports the reload already happened', async () => {
    const { claimChunkRecoveryGuard, clearChunkRecoveryGuard, CHUNK_RELOAD_PARAM } = await import('../staleDeployReload');
    clearChunkRecoveryGuard();
    window.history.replaceState(null, '', `/en/join/AB12?${CHUNK_RELOAD_PARAM}=1`);
    try {
      expect(claimChunkRecoveryGuard()).toBe(false);
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });

  it('Given the boot guard, Then it marks window.name with the same shared mark', async () => {
    const { CHUNK_RELOAD_WINDOW_MARK } = await import('../staleDeployReload');
    const { CHUNK_BOOT_GUARD_SCRIPT } = await import('@/utils/chunkBootGuard');
    expect(CHUNK_BOOT_GUARD_SCRIPT).toContain(`'${CHUNK_RELOAD_WINDOW_MARK}'`);
  });

  it('Given a cleared guard, Then the window.name mark is gone too', async () => {
    const { claimChunkRecoveryGuard, clearChunkRecoveryGuard, CHUNK_RELOAD_WINDOW_MARK } = await import('../staleDeployReload');
    clearChunkRecoveryGuard();
    expect(claimChunkRecoveryGuard()).toBe(true);
    expect(window.name).toContain(CHUNK_RELOAD_WINDOW_MARK);
    window.name = `keep${window.name}${CHUNK_RELOAD_WINDOW_MARK}`;
    clearChunkRecoveryGuard();
    expect(window.name).toBe('keep');
  });
});

describe('clearCachesAndReload activates waiting SW before unregister (t_9cc3561f)', () => {
  const originalSW = navigator.serviceWorker;
  const originalCaches = window.caches;
  const originalLocation = window.location;

  beforeEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        href: 'https://lexiclash.live/en/daily',
        reload: vi.fn(),
        replace: vi.fn(),
      },
    });
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: originalSW });
    Object.defineProperty(window, 'caches', { configurable: true, value: originalCaches });
    Object.defineProperty(window, 'location', { configurable: true, value: originalLocation });
  });

  it('updates + skipWaiting + deletes caches + unregisters, then cache-bust navigates', async () => {
    const { clearCachesAndReload, CHUNK_RELOAD_PARAM, SW_SKIP_WAITING_MESSAGE } = await import(
      '../staleDeployReload'
    );
    const postMessage = vi.fn();
    const update = vi.fn(async () => undefined);
    const unregister = vi.fn(async () => true);
    const deleteCache = vi.fn(async () => true);
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistrations: async () => [
          { update, waiting: { postMessage }, unregister },
        ],
      },
    });
    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: {
        keys: async () => ['lexiclash-v8-old'],
        delete: deleteCache,
      },
    });

    await clearCachesAndReload();

    expect(update).toHaveBeenCalled();
    expect(postMessage).toHaveBeenCalledWith(SW_SKIP_WAITING_MESSAGE);
    expect(deleteCache).toHaveBeenCalledWith('lexiclash-v8-old');
    expect(unregister).toHaveBeenCalled();
    expect(window.location.replace).toHaveBeenCalledOnce();
    expect(String((window.location.replace as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0])).toContain(
      `${CHUNK_RELOAD_PARAM}=`,
    );
  });
});

describe('isCrawlerUserAgent', () => {
  it.each([
    ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', true],
    ['Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)', true],
    ['Mozilla/5.0 (compatible; Google-InspectionTool/1.0)', true],
    ['Mozilla/5.0 (compatible; Baiduspider/2.0)', true],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140 Safari/537.36', false],
    ['Mozilla/5.0 (Linux; Android 14; CUBOT X30) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36', false],
    ['', false],
  ])('%s -> %s', (ua, expected) => {
    expect(isCrawlerUserAgent(ua)).toBe(expected);
  });
});
