'use client';

import { useCallback, useMemo } from 'react';
import { useFriends } from '@/hooks/useFriends';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { challengeTapDestination } from './challengeTap';

interface FriendPick {
  odUserId: string;
  username: string;
  displayName?: string;
}

interface Options {
  /** The auto-advance: sharing or challenging stops it. */
  auto: { cancel: () => void };
  rival: { username: string; userId?: string } | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  setChallengeFriend: (friend: FriendPick) => void;
  brag: { share: (surface: string) => Promise<unknown> | unknown };
  /** A brag link is worth sending (a final, or a round I won). */
  canBrag: boolean;
  /** No brag: the room share sheet. */
  openShareModal: () => void;
}

/** DETAILS' social actions: share my result, and challenge the rival (in-app friend, else one-tap share). */
export function useMpResultsShare({ auto, rival, isAuthenticated, isGuest, setChallengeFriend, brag, canBrag, openShareModal }: Options) {
  const { friends } = useFriends();
  const rivalFriend = useMemo(() => {
    if (!rival?.userId) return null;
    return friends.find((f) => f.odUserId === rival.userId) ?? null;
  }, [friends, rival]);

  const openChallenge = useCallback(() => {
    auto.cancel();
    const isFriend = !!rivalFriend;
    trackGrowthEvent('results_challenge_cta_tapped', { hasRival: !!rival, isFriend });
    trackGrowthEvent('mp_results_challenge_cta', { surface: 'mp_results' });
    // `|| !rivalFriend` is the type narrowing the destination helper cannot
    // express: in_app_friend only happens when the rival is already a friend.
    // A missing friend still one-tap shares — never a dead tap.
    if (challengeTapDestination({ authenticated: isAuthenticated, isGuest, hasRivalFriend: !!rivalFriend }) === 'one_tap_share' || !rivalFriend) {
      // Room-code modal was the dead end: taps, then dismiss, zero shares.
      void brag.share('mp_results_challenge');
      return;
    }
    setChallengeFriend({ odUserId: rivalFriend.odUserId, username: rivalFriend.username, displayName: rivalFriend.displayName });
  }, [auto, rivalFriend, rival, isAuthenticated, isGuest, setChallengeFriend, brag]);

  const share = useCallback(() => {
    auto.cancel();
    if (canBrag) {
      void brag.share('mp_results_details');
      return;
    }
    openShareModal();
  }, [auto, canBrag, brag, openShareModal]);

  return { openChallenge, share };
}
