// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';

const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const IPADOS_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';

function stubDevice(userAgent: string, hardwareConcurrency: number, maxTouchPoints: number, deviceMemory?: number) {
  vi.stubGlobal('navigator', { userAgent, hardwareConcurrency, maxTouchPoints, deviceMemory });
}

async function freshConfig() {
  vi.resetModules();
  const mod = await import('../performanceUtils');
  return mod.getPerformanceConfig();
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.classList.remove('low-end-device');
});

describe('getPerformanceConfig on Safari, which reports 2 cores on every iPhone and iPad', () => {
  it('Given an iPhone reporting 2 cores, When the tier is read, Then animations stay on', async () => {
    stubDevice(IPHONE_UA, 2, 5);
    const config = await freshConfig();
    expect(config.isLowEnd).toBe(false);
    expect(config.enableComplexAnimations).toBe(true);
    expect(document.documentElement.classList.contains('low-end-device')).toBe(false);
  });

  it('Given an iPad with the desktop UA reporting 2 cores, When the tier is read, Then animations stay on', async () => {
    stubDevice(IPADOS_UA, 2, 5);
    expect((await freshConfig()).isLowEnd).toBe(false);
  });

  it('Given a real 2-core Android phone, When the tier is read, Then it is still low-end', async () => {
    stubDevice(ANDROID_UA, 2, 5, 4);
    expect((await freshConfig()).isLowEnd).toBe(true);
  });
});
