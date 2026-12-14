import type { Page } from '@playwright/test';
import { test, expect } from './readOnly';

/**
 * Read-only smoke for the two interactive entry points behind Teacher Pro and
 * quick-play retention. Runs against E2E_BASE_URL (production by default after
 * deploy); readOnly.ts still aborts every other non-GET and all analytics.
 */

const QUICK_BOARD_CELLS = 36; // 6x6 classic grid (DEFAULT_DIFFICULTY = MEDIUM)

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(1);
}

test.describe('classroom student join (/en/join)', () => {
  test('code entry renders, advances to nickname, and throws nothing', async ({ page, pageErrors, consoleErrors }) => {
    const res = await page.goto('/en/join', { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBeLessThan(400);
    await expect(page.getByTestId('join-code-input')).toBeVisible();
    await expect(page.getByTestId('join-code-cell')).toHaveCount(6);

    // Typed as soon as the field shows, often before the page script runs: a real student on a slow phone does the same.
    await page.getByTestId('join-code-input').fill('ABC123');
    try {
      await expect(page.getByTestId('join-name-step')).toBeVisible();
    } catch (err) {
      const said = [...pageErrors.map((e) => `pageerror: ${e}`), ...consoleErrors];
      throw new Error(`${(err as Error).message}\nWhat the page reported: ${said.join(' | ') || 'nothing'}`);
    }
    await expect(page.getByTestId('join-code-chip')).toHaveText('ABC123');

    await page.waitForLoadState('load');
    expect(pageErrors).toEqual([]);
    await expectNoOverflow(page);
  });

  test('join-code resolve API rejects malformed codes and never degrades a valid-format lookup', async ({ request }) => {
    const bad = await request.get('/api/education/join-code/resolve?code=AB');
    expect(bad.status()).toBe(400);

    const res = await request.get('/api/education/join-code/resolve?code=ZZZZZZ');
    expect(res.status(), 'join-code resolve must not 5xx on an unknown code').toBe(200);
    const body = await res.json();
    expect(['classroom', 'game', 'arcade', 'ended', 'unknown']).toContain(body.kind);
    expect(body.degraded, 'join-code lookup hit a backend fault (Supabase/Redis)').not.toBe(true);
  });
});

test.describe('quick-play board load (/en/quick-play)', () => {
  test('classic round builds a real board past "Building your board…"', async ({ page, pageErrors }) => {
    // Board generation only builds a seeded grid and reads ghost rivals — no DB
    // writes. Opt in to that one POST; submit/auth/analytics stay blocked.
    await page.route('**/api/quick-play/round', (route) => route.continue());

    const res = await page.goto('/en/quick-play?mode=classic', { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBeLessThan(400);

    await expect(page.getByTestId('quick-load-error')).toHaveCount(0);
    await expect(page.getByTestId('quick-round-error')).toHaveCount(0);
    await expect(page.getByTestId('quick-stage-classic')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[role="gridcell"][data-letter]')).toHaveCount(QUICK_BOARD_CELLS, {
      timeout: 30_000,
    });

    expect(pageErrors).toEqual([]);
  });
});
