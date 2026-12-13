import type { Page } from '@playwright/test';
import { test, expect } from './readOnly';

/**
 * Read-only smoke for the daily puzzle boards behind retention and result shares.
 * Runs against E2E_BASE_URL (production by default after deploy); readOnly.ts
 * still aborts every non-GET and all analytics. Both puzzles load via GET only.
 */

const WHEEL_LETTERS = 7; // 1 center + 6 outer (generateWordWheelPuzzle)

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(1);
}

test.describe('daily Word Wheel (/en/daily/word-wheel)', () => {
  test('daily wheel deals a 7-letter board and throws nothing', async ({ page, pageErrors }) => {
    const res = await page.goto('/en/daily/word-wheel', { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBeLessThan(400);
    await expect(page.getByTestId('word-wheel-stage')).toBeVisible();

    const play = page.getByRole('button', { name: /^play$/i }).first();
    await expect(play).toBeVisible({ timeout: 30_000 });
    await play.click({ force: true });

    const letters = page.locator('[data-testid="wheel-orbit"] [data-wheel-letter]');
    await expect(letters).toHaveCount(WHEEL_LETTERS, { timeout: 30_000 });
    await expect(letters.first()).toBeVisible();

    await page.waitForLoadState('load');
    expect(pageErrors).toEqual([]);
    await expectNoOverflow(page);
  });
});

test.describe('daily Word Hunt (/en/daily/word-hunt)', () => {
  test('daily hunt deals a playable letter grid and throws nothing', async ({ page, pageErrors }) => {
    const res = await page.goto('/en/daily/word-hunt', { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBeLessThan(400);

    // First visit opens the hands-on lesson over the ready screen; skipping it starts the run.
    const skip = page.getByRole('button', { name: /^skip$/i });
    if (await skip.waitFor({ state: 'visible', timeout: 10_000 }).then(() => true, () => false)) {
      await skip.click();
    }

    await expect(page.getByTestId('hunt-stage')).toBeVisible({ timeout: 30_000 });
    const cells = page.locator('[role="gridcell"][data-letter]');
    await expect(cells.first()).toBeVisible();
    expect(await cells.count(), 'Word Hunt grid cells').toBeGreaterThanOrEqual(9);

    await page.waitForLoadState('load');
    expect(pageErrors).toEqual([]);
    await expectNoOverflow(page);
  });
});
