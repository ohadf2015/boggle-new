/**
 * Guest Player Utilities
 *
 * Guest player info and the guest id
 */

import type { GuestDailyPlayer } from './types';
import { GUEST_DAILY_PLAYER_KEY, GUEST_FINGERPRINT_KEY } from './constants';
import {
  getJsonFromLocalStorage,
  saveJsonToLocalStorage,
  getFromLocalStorage,
  saveToLocalStorage,
} from '@/utils/storageHelpers';

/**
 * Get or generate guest daily player info
 * This is stored in localStorage so the same guest always appears with the same name/avatar
 */
export async function getGuestDailyPlayer(): Promise<GuestDailyPlayer> {
  if (typeof window === 'undefined') {
    return { displayName: 'Guest', avatarEmoji: '🎯', avatarColor: '#6366f1' };
  }

  // Check if we already have stored guest player info
  const stored = getJsonFromLocalStorage<GuestDailyPlayer | null>(GUEST_DAILY_PLAYER_KEY, null);
  if (stored) {
    return stored;
  }

  // Generate new guest player info
  try {
    const response = await fetch('/api/random-name?language=en', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (response.ok) {
      const data = await response.json();
      const guestPlayer: GuestDailyPlayer = {
        displayName: data.name,
        avatarEmoji: data.avatar.emoji,
        avatarColor: data.avatar.color,
      };
      saveJsonToLocalStorage(GUEST_DAILY_PLAYER_KEY, guestPlayer);
      return guestPlayer;
    }
  } catch {
    // Fall through to default
  }

  // Fallback
  const fallback: GuestDailyPlayer = {
    displayName: ['WordNinja', 'LetterWizard', 'VowelViking', 'SyllableStar', 'GrammarGhost', 'SpellingBee', 'AlphabetAce', 'LexiconLion'][Math.floor(Math.random() * 8)],
    avatarEmoji: '🎯',
    avatarColor: '#6366f1',
  };
  saveJsonToLocalStorage(GUEST_DAILY_PLAYER_KEY, fallback);
  return fallback;
}

/**
 * Update guest daily player info (for name editing)
 * Allows guests to customize their display name
 */
export function updateGuestDailyPlayer(updates: Partial<GuestDailyPlayer>): GuestDailyPlayer | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const current = getJsonFromLocalStorage<GuestDailyPlayer>(
    GUEST_DAILY_PLAYER_KEY,
    {
      displayName: 'Guest',
      avatarEmoji: '🎯',
      avatarColor: '#6366f1',
    }
  );

  const updated: GuestDailyPlayer = {
    ...current,
    ...updates,
  };

  saveJsonToLocalStorage(GUEST_DAILY_PLAYER_KEY, updated);
  return updated;
}

/**
 * This device's guest id, kept in localStorage. Random, never derived from
 * device traits: identical phones (same model, OS, locale, timezone) hashed to
 * the same id and were told they had already played today's daily.
 * Ids stored by older builds are kept so returning guests keep their results.
 */
export async function getGuestFingerprint(): Promise<string> {
  if (typeof window === 'undefined') return '';
  const stored = getFromLocalStorage(GUEST_FINGERPRINT_KEY);
  if (stored) return stored;
  const id = generateGuestUUID();
  saveToLocalStorage(GUEST_FINGERPRINT_KEY, id);
  return id;
}

/**
 * Generate a simple UUID v4 for guest identification fallback
 */
function generateGuestUUID(): string {
  // Use crypto.randomUUID if available
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, '').substring(0, 16);
  }
  // Fallback for older browsers
  return 'xxxxxxxxxxxxxxxx'.replace(/x/g, () => {
    return Math.floor(Math.random() * 16).toString(16);
  });
}
