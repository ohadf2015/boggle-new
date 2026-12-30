import { trackEvent as trackGA4Event } from '@/components/GoogleAnalytics';
import { hideUrlSecretsDeep } from '@/lib/analytics/hideUrlSecrets';
import { getJsonFromLocalStorage } from '@/utils/storageHelpers';
import { getStoredUtmData } from '../utmCapture';
import { getGuestName, getGuestSessionId } from '../guestManager';
import logger from '@/utils/logger';
import { getAnalyticsAuthHeaders, getSessionId, trackGrowthEvent } from './core';
import type { GrowthEvent } from './events';

/** Share method type for tracking */
export type ShareMethod = 'whatsapp' | 'copy' | 'qr' | 'native' | 'facebook' | 'telegram' | 'twitter' | 'discord' | 'email' | 'sms' | 'linkedin';

/**
 * Track share event with method
 */
export const trackShare = (method: ShareMethod, gameCode?: string): void => {
  const eventMap: Record<string, GrowthEvent> = {
    whatsapp: 'share_whatsapp_clicked',
    copy: 'share_link_copied',
    qr: 'share_qr_generated',
    native: 'share_link_copied',
    facebook: 'share_link_copied',
    telegram: 'share_link_copied',
    twitter: 'share_link_copied',
    discord: 'share_link_copied',
    email: 'share_link_copied',
    sms: 'share_link_copied',
  };

  const event = eventMap[method];
  if (event) {
    trackGrowthEvent(event, {
      shareMethod: method,
      gameCode,
    });
    // Funnel event for share action
    const platformMap: Record<string, string> = {
      copy: 'clipboard', native: 'native', whatsapp: 'whatsapp',
      facebook: 'native', telegram: 'native', twitter: 'native',
      discord: 'native', email: 'native', sms: 'native',
    };
    trackGA4Event('funnel_share', { platform: platformMap[method] || 'native' });
  }
};

/**
 * Get growth metrics summary (for admin dashboard)
 */
export const getGrowthMetricsSummary = (): {
  totalShares: number;
  totalAchievements: number;
  avgStreakDays: number;
  conversionEvents: number;
} => {
  if (typeof window === 'undefined') {
    return { totalShares: 0, totalAchievements: 0, avgStreakDays: 0, conversionEvents: 0 };
  }

  const events = getJsonFromLocalStorage<Array<{ event: string; data: { streakDays?: number } }>>(
    'lexiclash_growth_events',
    []
  );

  const shareEvents = events.filter((e) =>
    ['share_whatsapp_clicked', 'share_link_copied'].includes(e.event)
  );

  const achievementEvents = events.filter((e) => e.event === 'achievement_earned');

  const streakEvents = events.filter((e) => e.event === 'streak_milestone');

  const conversionEvents = events.filter((e) =>
    ['signup_completed', 'first_win_signup_completed'].includes(e.event)
  );

  const avgStreak =
    streakEvents.length > 0
      ? streakEvents.reduce((sum, e) => sum + (e.data?.streakDays || 0), 0) / streakEvents.length
      : 0;

  return {
    totalShares: shareEvents.length,
    totalAchievements: achievementEvents.length,
    avgStreakDays: Math.round(avgStreak),
    conversionEvents: conversionEvents.length,
  };
};

/**
 * Generate a unique referral code for sharing
 */
export const generateReferralCode = (userId?: string): string => {
  const base = userId || getSessionId();
  const hash = base.split('').reduce((acc, char) => {
    return ((acc << 5) - acc + char.charCodeAt(0)) | 0;
  }, 0);

  return Math.abs(hash).toString(36).substring(0, 6).toUpperCase();
};

/**
 * Get share URL with referral tracking
 * @param gameCode - The game code
 * @param referralCode - Optional referral code
 * @param utmSource - UTM source for tracking (defaults to 'referral')
 */
export const getShareUrlWithTracking = (gameCode: string, referralCode?: string, utmSource: string = 'referral'): string => {
  if (typeof window === 'undefined') return '';

  const baseUrl = window.location.origin;
  const params = new URLSearchParams();
  params.set('room', gameCode);

  if (referralCode) {
    params.set('ref', referralCode);
  }

  // Add UTM tracking for analytics
  params.set('utm_source', utmSource);
  params.set('utm_medium', 'referral');
  params.set('utm_campaign', 'player_invite');

  return `${baseUrl}?${params.toString()}`;
};

/**
 * Track analytics event to server (for guest player tracking)
 * This sends events to the backend for database storage
 */
export const trackAnalyticsEvent = async (
  eventType: string,
  guestName?: string,
  metadata: Record<string, unknown> = {}
): Promise<void> => {
  if (typeof window === 'undefined') return;

  try {
    const utmData = getStoredUtmData();
    const sessionId = getGuestSessionId();
    const storedGuestName = getGuestName();

    const payload = {
      event_type: eventType,
      session_id: sessionId,
      guest_name: guestName || storedGuestName || null,
      utm_source: utmData?.utm_source || utmData?.ref || null,
      utm_medium: utmData?.utm_medium || null,
      utm_campaign: utmData?.utm_campaign || null,
      referrer: utmData?.referrer || null,
      metadata,
    };

    // Fire and forget - don't block on response. Attach the verified bearer
    // token (when signed in) so the server can resolve real player identity.
    const authHeaders = await getAnalyticsAuthHeaders();
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify(hideUrlSecretsDeep(payload)),
    }).catch((err) => {
      logger.warn('[ANALYTICS] Failed to track event:', err);
    });
  } catch (error) {
    logger.warn('[ANALYTICS] Error tracking event:', error);
  }
};

/**
 * Track guest player joining a game
 */
export const trackGuestJoin = (
  guestName: string,
  gameCode: string,
  language?: string
): void => {
  trackAnalyticsEvent('guest_join', guestName, { gameCode, language });
  trackGrowthEvent('room_joined_via_link', { gameCode, isGuest: true });
};

/**
 * Track guest player game completion
 */
export const trackGuestGameComplete = (
  guestName: string,
  gameCode: string,
  score: number,
  wordCount: number,
  isWinner: boolean
): void => {
  trackAnalyticsEvent('guest_game_complete', guestName, {
    gameCode,
    score,
    wordCount,
    isWinner,
  });
};

/**
 * Track page view with UTM data
 */
export const trackPageView = (path?: string): void => {
  if (typeof window === 'undefined') return;

  const guestName = getGuestName();
  trackAnalyticsEvent('page_view', guestName || undefined, {
    path: path || window.location.pathname,
    search: window.location.search,
  });
};
