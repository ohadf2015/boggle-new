/**
 * Notification Scheduler
 * Uses globalThis.Capacitor.Plugins to avoid @capacitor/* imports that break Turbopack.
 */

 

import { isNative } from '../platform';
import { NOTIFICATION_IDS } from './types';

function getLocalNotifications(): any | null {
  return (globalThis as any).Capacitor?.Plugins?.LocalNotifications ?? null;
}

export async function cancelDailyNotification(): Promise<void> {
  if (!isNative()) return;

  try {
    const LN = getLocalNotifications();
    if (LN) await LN.cancel({ notifications: [{ id: NOTIFICATION_IDS.DAILY_CHALLENGE }] });
  } catch (error) {
    console.error('Failed to cancel daily notification:', error);
  }
}
