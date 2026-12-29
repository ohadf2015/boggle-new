import toast from 'react-hot-toast';
import logger from '@/utils/logger';
import { trackReferralInviteSent } from '@/utils/viralTracking';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { stripEmoji } from '@/lib/share/stripEmoji';

export type ShareMethod =
  | 'whatsapp'
  | 'facebook'
  | 'telegram'
  | 'twitter'
  | 'discord'
  | 'email'
  | 'sms'
  | 'linkedin'
  | 'clipboard'
  | 'web_share_api'
  | 'fallback_clipboard';

/**
 * Unified share-completion event. Fires alongside surface-specific events
 * (share_whatsapp_clicked etc.) so the "Share Action (Any Method)" PostHog
 * goal can match without knowing every channel name. Caller passes the
 * concrete `method` so we can break down conversion by channel.
 */
export function trackShareCompleted(
  method: ShareMethod,
  extras?: Record<string, string | number | boolean>,
): void {
  trackGrowthEvent('share_completed', { method, ...(extras ?? {}) });
}

/**
 * Translation function type. Matches LanguageContext's real `t(path,
 * fallbackOrParams?, params?)` signature — the second argument can be
 * either a plain string fallback or a params object. This was previously
 * typed as `params` only, which silently forbade the (perfectly valid)
 * `t(key, 'fallback')` form that replaced the dead `t(key) || 'fallback'`
 * pattern below.
 */
type TranslationFunction = (
  key: string,
  fallbackOrParams?: string | Record<string, string | number>,
  params?: Record<string, string | number>,
) => string;

/**
 * Get the join URL for a game room
 * @param gameCode - The game code
 * @param utmSource - Optional UTM source to track where link came from
 * @param hostName - Optional host display name (truncated to 24 chars). When set,
 *   appended as `host=<encoded>` so the recipient's onboarding can name them.
 * @returns The full URL to join the game
 */
export const getJoinUrl = (gameCode: string, utmSource?: string, hostName?: string): string => {
  if (typeof window === 'undefined') return '';
  if (!gameCode) return '';
  const origin = window.location.origin;
  // Extract current locale from the URL path (e.g. /en/..., /he/...)
  const localeMatch = window.location.pathname.match(/^\/([a-z]{2})(\/|$)/);
  const locale = localeMatch?.[1] || 'en';
  const params = new URLSearchParams();
  params.set('room', gameCode);
  if (utmSource) {
    params.set('utm_source', utmSource);
    params.set('utm_medium', 'referral');
    params.set('utm_campaign', 'player_invite');
  }
  if (hostName && hostName.trim()) {
    params.set('host', hostName.trim().slice(0, 24));
  }
  return `${origin}/${locale}?${params.toString()}`;
};

/**
 * Share URL for the MP results brag card. The room outlives the game (it's
 * held open for the rematch), so while a code exists the card carries a LIVE
 * join link — a friend who taps it lands in the room for the next round.
 * Without a code (or during SSR) it falls back to the homepage.
 */
export interface BragShareParams {
  score: number;
  rival?: number | null;
  name?: string | null;
  mode?: string | null;
  words?: number | null;
  best?: string | null;
  kind?: 'result' | 'record' | 'worldRecord' | 'achievement' | 'level';
  title?: string | null;
  me?: string | null;
}

export const getBragShareUrl = (
  gameCode?: string,
  brag?: BragShareParams
): string => {
  if (!gameCode) return 'https://lexiclash.live';
  if (typeof window === 'undefined') return '';

  // Points at /{locale}/brag/{code}, NOT the old /{locale}?room={code}.
  // A brag link has to unfurl into the result image, and og:image comes from the
  // metadata of whatever URL is pasted. Hanging it off the homepage would mean
  // reading searchParams in the homepage's generateMetadata, which forces
  // dynamic rendering on the app's primary SEO and LCP page. The brag page's own
  // CTA carries the room code onward, so the rematch is still one tap away.
  const origin = window.location.origin;
  const localeMatch = window.location.pathname.match(/^\/([a-z]{2})(\/|$)/);
  const locale = localeMatch?.[1] || 'en';

  const params = new URLSearchParams();
  if (brag) {
    params.set('score', String(Math.max(0, Math.round(brag.score))));
    if (brag.rival != null) params.set('rival', String(Math.max(0, Math.round(brag.rival))));
    if (brag.name) params.set('name', brag.name.slice(0, 24));
    if (brag.mode) params.set('mode', brag.mode);
    if (brag.words != null) params.set('words', String(Math.max(0, Math.round(brag.words))));
    if (brag.best) params.set('best', brag.best.slice(0, 20));
    if (brag.kind && brag.kind !== 'result') params.set('kind', brag.kind);
    if (brag.title) params.set('title', brag.title.slice(0, 40));
    if (brag.me) params.set('me', brag.me.slice(0, 24));
  }
  params.set('utm_source', 'brag_card');
  params.set('utm_medium', 'referral');
  params.set('utm_campaign', 'player_invite');

  return `${origin}/${locale}/brag/${encodeURIComponent(gameCode)}?${params.toString()}`;
};

/**
 * Copy the join URL to clipboard
 * @param gameCode - The game code
 * @param t - Translation function (optional for backward compatibility)
 * @param utmSource - UTM source for tracking (defaults to 'copy')
 * @param hostName - Host display name for the invitee's "X invited you" banner
 * @returns Success status
 */
export const copyJoinUrl = async (gameCode: string, t: TranslationFunction | null = null, utmSource: string = 'copy', hostName?: string): Promise<boolean> => {
  const url = getJoinUrl(gameCode, utmSource, hostName);

  try {
    await navigator.clipboard.writeText(url);
    const successMessage = t ? t('share.linkCopied') : 'Link copied! 📋';
    toast.success(successMessage, {
      duration: 2000,
      icon: '✅',
    });
    trackReferralInviteSent();
    trackShareCompleted('clipboard', { utm_source: utmSource });
    return true;
  } catch (clipboardError) {
    // Fallback 1: execCommand for older browsers
    try {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);

      if (success) {
        const successMessage = t ? t('share.linkCopied') : 'Link copied! 📋';
        toast.success(successMessage, {
          duration: 2000,
          icon: '✅',
        });
        trackReferralInviteSent();
        trackShareCompleted('fallback_clipboard', { utm_source: utmSource });
        return true;
      }
      throw new Error('execCommand copy returned false');
    } catch {
      // Fallback 2: Web Share API (works on most mobile browsers)
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ url });
          trackShareCompleted('web_share_api', { utm_source: utmSource });
          return true;
        } catch (shareError) {
          // User cancelled or share failed — only log if not user-cancelled
          if (shareError instanceof DOMException && shareError.name === 'AbortError') {
            return false;
          }
          logger.warn('Share API also failed:', shareError);
        }
      }

      // All methods failed — show URL in toast for manual copying
      const isNotAllowed = clipboardError instanceof DOMException && clipboardError.name === 'NotAllowedError';
      if (isNotAllowed) {
        logger.warn('Clipboard copy failed (NotAllowedError, all fallbacks exhausted)');
      } else {
        logger.warn('Failed to copy URL:', clipboardError);
      }
      const manualCopyMsg = t ? t('share.manualCopy') : 'Copy this link:';
      toast(`${manualCopyMsg}\n${url}`, {
        duration: 8000,
        icon: '📋',
      });
      return false;
    }
  }
};

/**
 * Share game via WhatsApp
 * @param gameCode - The game code
 * @param roomName - The room name (optional)
 * @param t - Translation function
 */
export const shareViaWhatsApp = (gameCode: string, roomName: string = '', t: TranslationFunction, hostName?: string): void => {
  // Use utm_source=whatsapp to track shares from WhatsApp
  const url = getJoinUrl(gameCode, 'whatsapp', hostName);

  const roomText = roomName ? `\n${t('share.room')}: ${roomName}` : '';
  const message = `🎮 ${t('share.inviteMessage')}\n${roomText}\n${t('share.code')}: ${gameCode}\n\n${t('share.joinViaLink')}:\n${url}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
  trackReferralInviteSent();
  trackShareCompleted('whatsapp');
};

/**
 * Share game via Twitter/X
 * Opens Twitter's intent URL with pre-filled text
 * @param message - The message to tweet
 * @param url - The URL to include
 */
export const shareViaTwitter = (message: string, url?: string): void => {
  // Twitter/X Web Intent URL
  const text = url ? `${message}\n${url}` : message;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(twitterUrl, '_blank', 'width=550,height=420');
  trackShareCompleted('twitter');
};

/**
 * Share game via Discord
 * Copies a formatted message to clipboard for pasting in Discord
 * Discord doesn't have a direct share URL, so we copy to clipboard
 * @param message - The message to share
 * @param url - The URL to include
 * @param t - Translation function
 * @returns Promise resolving to success status
 */
export const shareViaDiscord = async (message: string, url: string, t: TranslationFunction | null = null): Promise<boolean> => {
  // Discord-optimized formatting with embed-friendly URL
  const discordMessage = `${message}\n${url}`;

  try {
    await navigator.clipboard.writeText(discordMessage);
    const successMessage = t ? t('share.discordCopied') : 'Copied for Discord! Paste in your server 💬';
    toast.success(successMessage, {
      duration: 3000,
      icon: '🎮',
    });
    trackShareCompleted('discord');
    return true;
  } catch (error) {
    logger.error('Failed to copy for Discord:', error);
    const errorMessage = t ? t('share.copyError') : 'Error copying message';
    toast.error(errorMessage, { duration: 2000 });
    return false;
  }
};

/**
 * Share game via Email
 * Opens the default email client with pre-filled subject and body
 * @param subject - Email subject line
 * @param body - Email body content
 * @param url - The URL to include in the body
 */
export const shareViaEmail = (subject: string, body: string, url: string): void => {
  // Build mailto URL with subject and body
  const fullBody = `${body}\n\n${url}`;
  const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
  window.location.href = mailtoUrl;
  trackShareCompleted('email');
};

/**
 * Share game via SMS
 * Opens the native SMS app with pre-filled message (mobile only)
 * @param message - The message to send
 * @param url - The URL to include
 */
export const shareViaSms = (message: string, url: string): void => {
  // SMS URL format - works on iOS and Android
  // Using body parameter which is more widely supported
  const fullMessage = `${message}\n${url}`;
  // iOS uses &body=, Android uses ?body= - use ? for broader compatibility
  const smsUrl = `sms:?body=${encodeURIComponent(fullMessage)}`;
  window.location.href = smsUrl;
  trackShareCompleted('sms');
};

/**
 * Check if SMS sharing is likely supported (mobile device)
 * @returns boolean indicating if SMS share is available
 */
export const canShareViaSms = (): boolean => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;

  // Check for mobile user agents
  const userAgent = navigator.userAgent.toLowerCase();
  const isMobile = /iphone|ipad|ipod|android|webos|blackberry|windows phone/i.test(userAgent);

  return isMobile;
};

/**
 * Player archetype for enhanced share cards
 */
export interface ShareArchetype {
  id: string;
  name: string;
  emoji: string;
}

/**
 * Game result data for personalized sharing
 */
export interface GameResultForShare {
  score: number;
  wordCount: number;
  isWinner: boolean;
  achievements?: Array<{ id: string; icon?: string; name?: string }>;
  longestWord?: string;
  streakDays?: number;
  /** Max combo level achieved during the game */
  maxCombo?: number;
  /** Player archetype based on playstyle */
  archetype?: ShareArchetype;
  /** Placement in the game (1st, 2nd, etc.) */
  placement?: number;
  /** Total players in the game */
  totalPlayers?: number;
}

/**
 * Generate a personalized share message based on game results
 * @param gameCode - The game code
 * @param result - Game result data
 * @param language - Language code ('en', 'he', 'sv', 'ja')
 * @param utmSource - UTM source for tracking (defaults to 'whatsapp')
 * @returns Personalized share message
 */
export const generatePersonalizedShareMessage = (
  gameCode: string,
  result: GameResultForShare,
  language: string = 'en',
  utmSource: string = 'whatsapp'
): string => {
  const url = getJoinUrl(gameCode, utmSource);
  const { score, wordCount, isWinner, achievements = [], longestWord, streakDays } = result;

  // Score-based emoji
  const getScoreEmoji = (): string => {
    if (score > 150) return '🔥';
    if (score > 100) return '⚡';
    if (score > 50) return '⭐';
    return '🎮';
  };

  // Achievement icons (max 3)
  const achievementIcons = achievements
    .slice(0, 3)
    .map(a => a.icon || '🏆')
    .join('');

  // Streak text
  const streakText = streakDays && streakDays > 1
    ? language === 'he'
      ? `\n🔥 רצף של ${streakDays} ימים!`
      : `\n🔥 ${streakDays} day streak!`
    : '';

  // Hebrew messages
  if (language === 'he') {
    if (isWinner) {
      if (score > 100 && achievements.length > 0) {
        return `${getScoreEmoji()} ניצחתי ב-LexiClash עם ${score} נקודות! ${achievementIcons}\nמצאתי ${wordCount} מילים${longestWord ? ` (הכי ארוכה: ${longestWord})` : ''}.${streakText}\n\nמי יכול לנצח אותי?\n${url}`;
      }
      if (score > 100) {
        return `${getScoreEmoji()} השגתי ${score} נקודות ב-LexiClash!\n${wordCount} מילים. תצליחו לנצח אותי?${streakText}\n\n${url}`;
      }
      return `🏆 ניצחתי ב-LexiClash!\nמצאתי ${wordCount} מילים וצברתי ${score} נקודות.${streakText}\n\nבואו לשחק: ${url}`;
    }
    return `🎮 שיחקתי ב-LexiClash ומצאתי ${wordCount} מילים!\nבואו לשחק איתי: ${url}`;
  }

  // Swedish messages
  if (language === 'sv') {
    if (isWinner) {
      if (score > 100) {
        return `${getScoreEmoji()} Vann just LexiClash med ${score} poäng! ${achievementIcons}\nHittade ${wordCount} ord.${streakText}\n\nKan du slå mig?\n${url}`;
      }
      return `🏆 Vann LexiClash!\nHittade ${wordCount} ord och fick ${score} poäng.${streakText}\n\nSpela med mig: ${url}`;
    }
    return `🎮 Spelade precis LexiClash och hittade ${wordCount} ord!\nGå med mig: ${url}`;
  }

  // Japanese messages
  if (language === 'ja') {
    if (isWinner) {
      if (score > 100) {
        return `${getScoreEmoji()} LexiClashで${score}ポイント獲得！${achievementIcons}\n${wordCount}語を見つけました。${streakText}\n\n私に勝てますか？\n${url}`;
      }
      return `🏆 LexiClashで勝利！\n${wordCount}語を見つけ、${score}ポイント獲得。${streakText}\n\n一緒に遊ぼう: ${url}`;
    }
    return `🎮 LexiClashで${wordCount}語を見つけました！\n参加してね: ${url}`;
  }

  // English (default)
  if (isWinner) {
    if (score > 100 && achievements.length > 0) {
      return `${getScoreEmoji()} Just crushed it in LexiClash with ${score} points! ${achievementIcons}\nFound ${wordCount} words${longestWord ? ` (longest: ${longestWord})` : ''}.${streakText}\n\nThink you can beat me?\n${url}`;
    }
    if (score > 100) {
      return `${getScoreEmoji()} Just scored ${score} points in LexiClash!\n${wordCount} words found. Can you beat my score?${streakText}\n\n${url}`;
    }
    return `🏆 Won at LexiClash!\nFound ${wordCount} words and scored ${score} points.${streakText}\n\nJoin me: ${url}`;
  }
  return `🎮 Just played LexiClash and found ${wordCount} words!\nJoin my game: ${url}`;
};

/**
 * A/B Testing Infrastructure for Share Messages
 */


// ─── UGC Share Functions ─────────────────────────────────────────

/**
 * Get the URL for a community board
 */
export const getBoardUrl = (boardCode: string, locale: string = 'en'): string => {
  if (typeof window === 'undefined') return '';
  const baseUrl = process.env.REACT_APP_PUBLIC_URL || window.location.origin;
  return `${baseUrl}/${locale}/community/${boardCode}?utm_source=share&utm_medium=board`;
};

/**
 * Share a community board via various channels
 */
export const shareBoard = (
  boardCode: string,
  title: string,
  creatorName: string,
  locale: string,
  t: TranslationFunction
): void => {
  const url = getBoardUrl(boardCode, locale);
  const message = stripEmoji(`${t('ugc.board.shareMessage')}\n${t('ugc.board.createdBy', { name: creatorName })}\n\n${url}`);

  if (navigator.share) {
    navigator.share({ title: stripEmoji(title), text: message, url })
      .then(() => trackShareCompleted('web_share_api', { surface: 'board' }))
      .catch(() => {
        // Fallback to clipboard
        navigator.clipboard.writeText(message)
          .then(() => trackShareCompleted('clipboard', { surface: 'board' }))
          .catch(() => {});
      });
  } else {
    navigator.clipboard.writeText(message).then(() => {
      toast.success(t('share.linkCopied', 'Link copied!'), { duration: 2000, icon: '✅' });
      trackShareCompleted('clipboard', { surface: 'board' });
    }).catch(() => {});
  }
};
