'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { copyJoinUrl, getJoinUrl, trackShareCompleted } from '@/utils/share';
import { trackReferralInviteSent } from '@/utils/viralTracking';
import { stripEmoji } from '@/lib/share/stripEmoji';

type T = (path: string, params?: Record<string, string | number>) => string;

interface UseRoomInviteArgs {
  gameCode: string;
  /** The room host's display name: the invitee's onboarding says who invited them. */
  hostName?: string;
  /** Which lobby surface sent the invite (utm_source on the link and the share event). */
  utmSource: string;
  t: T;
}

/**
 * The lobby's ONE invite action. Opens the native share sheet with a join link
 * that names the host; where there is no share sheet (desktop, in-app
 * webviews that refuse it) the same link is copied instead. A dismissed sheet
 * is the player's choice and does nothing.
 */
export function useRoomInvite({ gameCode, hostName, utmSource, t }: UseRoomInviteArgs) {
  const joinUrl = getJoinUrl(gameCode, utmSource, hostName);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const copy = useCallback(async () => {
    // The lobby's t is LanguageContext's t; copyJoinUrl only ever calls it with a key.
    const ok = await copyJoinUrl(gameCode, t as Parameters<typeof copyJoinUrl>[1], utmSource, hostName);
    if (!ok) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }, [gameCode, t, utmSource, hostName]);

  const share = useCallback(async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      await copy();
      return;
    }
    try {
      await navigator.share({ title: stripEmoji(t('share.title')), text: stripEmoji(t('share.text', { code: gameCode })), url: joinUrl });
      trackShareCompleted('web_share_api', { utm_source: utmSource });
      trackReferralInviteSent();
    } catch (err) {
      // Dismissing the sheet is a choice. Anything else refused the share:
      // copy instead of dying silently (GR #10878).
      if (err instanceof DOMException && err.name === 'AbortError') return;
      await copy();
    }
  }, [copy, gameCode, joinUrl, t, utmSource]);

  return { joinUrl, share, copy, copied };
}
