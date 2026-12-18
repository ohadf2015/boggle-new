'use client';

import React, { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Swords, UserPlus, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FriendStatusProvider, useFriendStatus } from '@/components/friends/FriendStatusContext';
import { useSocialCapabilities } from '@/hooks/useSocialCapabilities';
import AuthModal from '@/components/auth/AuthModal';
import type { ScoreChallenge } from '@/utils/challenges';

export const CHALLENGE_BACK_SURFACE = 'shared_challenge_results';

/**
 * "Challenge back" on the shared score-challenge results screen.
 *
 * Friends: one tap stashes the existing async-challenge config for the creator
 * and opens a fresh solo board (`/singleplayer?autoStart=challenge`); the
 * producer hook on that game's results sends the challenge.
 * Not friends: offers Add friend first (or Accept, if the creator already asked).
 * Signed out: offers sign-in (AuthModal), then the same logic applies.
 * Hidden for the creator, when the creator is unknown, and for child-tier players.
 */
export function ChallengeBackButton({ challenge, className }: { challenge: ScoreChallenge; className?: string }) {
  const { user, isAuthenticated } = useAuth();
  const creatorId = challenge.creatorId;
  if (!creatorId) return null;
  if (isAuthenticated && user?.id && user.id === creatorId) return null;
  return (
    <FriendStatusProvider>
      <ChallengeBackInner challenge={challenge} creatorId={creatorId} className={className} />
    </FriendStatusProvider>
  );
}

const BTN =
  'w-full flex items-center justify-center gap-2 p-4 font-black text-lg uppercase rounded-neo border-4 border-neo-black shadow-hard-lg hover:shadow-hard-xl hover:-translate-y-1 transition bg-neo-pink text-white whitespace-normal break-words leading-tight min-w-0';

function ChallengeBackInner({ challenge, creatorId, className }: { challenge: ScoreChallenge; creatorId: string; className?: string }) {
  const router = useRouter();
  const { language, t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const ctx = useFriendStatus();
  const { tier } = useSocialCapabilities();
  const [busy, setBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const startChallenge = useCallback(() => {
    try {
      sessionStorage.setItem(
        'pendingAsyncChallenge',
        JSON.stringify({
          friendUserId: creatorId,
          friendUsername: challenge.creatorUsername,
          gameMode: 'classic',
          language: challenge.language || language || 'en',
          durationSeconds: Math.min(600, Math.max(30, challenge.durationSeconds || 120)),
          createdAt: Date.now(),
        }),
      );
    } catch {
      toast.error(t('challengeResults.challengeBackFailed'));
      return;
    }
    toast.success(t('friends.challenges.async.playInstruction'));
    router.push(`/${language}/singleplayer?autoStart=challenge`);
  }, [creatorId, challenge.creatorUsername, challenge.language, challenge.durationSeconds, language, router, t]);

  if (tier === 'child') return null;
  if (isAuthenticated && user?.id === creatorId) return null;

  if (!isAuthenticated) {
    return (
      <>
        <Button
          data-testid="challenge-back-signin"
          onClick={() => setAuthOpen(true)}
          className={`${BTN} ${className ?? ''}`}
        >
          <Swords className="w-5 h-5 shrink-0" />
          {t('challengeResults.challengeBack')}
        </Button>
        {authOpen && <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="signup" />}
      </>
    );
  }

  const relation = ctx?.relationFor(creatorId) ?? 'none';
  if (relation === 'self') return null;

  if (relation === 'friend') {
    return (
      <Button data-testid="challenge-back" onClick={startChallenge} className={`${BTN} ${className ?? ''}`}>
        <Swords className="w-5 h-5 shrink-0" />
        {t('challengeResults.challengeBack')}
      </Button>
    );
  }

  if (relation === 'sent') {
    return (
      <div className="space-y-1">
        <Button data-testid="challenge-back-sent" disabled className={`${BTN} ${className ?? ''} opacity-70`}>
          <Check className="w-5 h-5 shrink-0" />
          {t('challengeResults.friendRequestSent')}
        </Button>
        <p className="text-center text-xs font-semibold text-neo-white/80">
          {t('challengeResults.challengeBackAfterFriends', { name: challenge.creatorUsername })}
        </p>
      </div>
    );
  }

  const incoming = relation === 'incoming';
  const addFriend = async () => {
    if (!ctx || busy) return;
    setBusy(true);
    try {
      if (incoming) {
        const ok = await ctx.acceptFrom(creatorId, CHALLENGE_BACK_SURFACE);
        if (!ok) toast.error(t('challengeResults.challengeBackFailed'));
      } else {
        const res = await ctx.sendTo(creatorId, CHALLENGE_BACK_SURFACE);
        if (!res) toast.error(t('challengeResults.challengeBackFailed'));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1">
      <Button data-testid="challenge-back-add-friend" disabled={busy} onClick={() => void addFriend()} className={`${BTN} ${className ?? ''}`}>
        {busy ? <Loader2 className="w-5 h-5 shrink-0 animate-spin" /> : <UserPlus className="w-5 h-5 shrink-0" />}
        {incoming ? t('challengeResults.acceptFriendToChallenge') : t('challengeResults.addFriendToChallenge')}
      </Button>
      <p className="text-center text-xs font-semibold text-neo-white/80">
        {t('challengeResults.challengeBackAfterFriends', { name: challenge.creatorUsername })}
      </p>
    </div>
  );
}

export default ChallengeBackButton;
