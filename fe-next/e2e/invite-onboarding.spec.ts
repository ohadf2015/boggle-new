import { test, expect } from '@playwright/test';
import {
  goto,
  clearOnboardingState,
  waitForHydration,
} from './helpers/test-utils';

/** An invite link (`/en?room=ABC123&host=Alice`) takes a first-time visitor straight to the room. */

const ROOM_CODE = 'ABC123';

test.describe('Invite link', () => {
  test('a first-time visitor lands in the room without onboarding', async ({ page }) => {
    await goto(page, '/');
    await clearOnboardingState(page);
    await page.evaluate(() => sessionStorage.clear());

    await page.goto(`/en?room=${ROOM_CODE}&host=Alice`);

    await expect(page).toHaveURL(new RegExp(`/multiplayer\\?room=${ROOM_CODE}`), { timeout: 5000 });
    await expect(page.getByTestId('onboarding-flow')).toHaveCount(0);
  });
});

test.describe('Practice hub fallback', () => {
  test('PendingRoomBanner appears on /practice when invite still pending', async ({ page }) => {
    await goto(page, '/');
    // Mark onboarding completed so we go straight to LandingView, then to /practice
    await page.evaluate(() => {
      localStorage.setItem('lexiclash_onboarding_completed', 'true');
      // Seed a pending invite directly so we don't have to walk the FTUE
      sessionStorage.setItem(
        'lexiclash_pending_room_invite',
        JSON.stringify({ code: 'ABC123', hostName: 'Alice', ts: Date.now() }),
      );
    });

    await goto(page, '/practice');
    await waitForHydration(page);

    const banner = page.getByTestId('pending-room-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText('Alice');
    await expect(banner).toContainText('ABC123');

    // Tap CTA → consume invite + navigate to room
    await page.getByTestId('pending-room-banner-cta').click();
    await expect(page).toHaveURL(/\/multiplayer\?room=ABC123/, { timeout: 5000 });
  });
});
