'use client';

import React, { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Check, Loader2 } from 'lucide-react';
import Avatar from '@/components/Avatar';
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
 * Shown as a quiet row about the creator: their avatar, name, a short line, and one small outlined button.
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

const SMALL_BTN =
  'shrink-0 inline-flex items-center justify-center gap-1 h-9 px-3 rounded-[10px] bg-transparent text-neo-pink border-2 border-neo-pink font-black text-xs uppercase tracking-wide hover:bg-neo-pink/10 transition disabled:opacity-70 whitespace-nowrap leading-tight text-center';

function OpponentRow({
  challenge,
  creatorId,
  sub,
  className,
  children,
}: {
  challenge: ScoreChallenge;
  creatorId: string;
  sub: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-testid="challenge-back-row"
      className={`flex items-center gap-3 rounded-neo border-2 border-[#2c2c48] bg-[#141428] py-3 ps-3.5 pe-3 ${className ?? ''}`}
    >
      {/* The creator's own avatar (seeded from their id, as on other social surfaces). The challenge payload has no saved avatar. */}
      <Avatar userId={creatorId} pixelSize={40} className="shrink-0" />
      <div className="flex-1 min-w-0 text-start">
        <p className="font-extrabold text-[15px] text-white truncate">{challenge.creatorUsername}</p>
        {sub && <p className="mt-0.5 text-xs font-semibold text-neo-white/75 leading-snug">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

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

  const sendNew = t('challengeResults.sendNewChallenge');

  if (!isAuthenticated) {
    return (
      <>
        <OpponentRow challenge={challenge} creatorId={creatorId} sub={sendNew} className={className}>
          <button
            type="button"
            data-testid="challenge-back-signin"
            onClick={() => setAuthOpen(true)}
            className={SMALL_BTN}
          >
            {t('challengeResults.challengeShort')}
          </button>
        </OpponentRow>
        {authOpen && <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="signup" />}
      </>
    );
  }

  const relation = ctx?.relationFor(creatorId) ?? 'none';
  if (relation === 'self') return null;

  if (relation === 'friend') {
    return (
      <OpponentRow challenge={challenge} creatorId={creatorId} sub={sendNew} className={className}>
        <button type="button" data-testid="challenge-back" onClick={startChallenge} className={SMALL_BTN}>
          {t('challengeResults.challengeShort')}
        </button>
      </OpponentRow>
    );
  }

  if (relation === 'sent') {
    return (
      <OpponentRow
        challenge={challenge}
        creatorId={creatorId}
        sub={t('challengeResults.challengeBackAfterFriends', { name: challenge.creatorUsername })}
        className={className}
      >
        <button type="button" data-testid="challenge-back-sent" disabled className={SMALL_BTN}>
          <Check className="w-4 h-4 shrink-0" />
          {t('challengeResults.friendRequestSent')}
        </button>
      </OpponentRow>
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
    <OpponentRow
      challenge={challenge}
      creatorId={creatorId}
      sub={incoming
        ? t('challengeResults.challengeBackAfterFriends', { name: challenge.creatorUsername })
        : t('challengeResults.addFriendToChallengeBack')}
      className={className}
    >
      <button
        type="button"
        data-testid="challenge-back-add-friend"
        disabled={busy}
        onClick={() => void addFriend()}
        className={SMALL_BTN}
      >
        {busy && <Loader2 className="w-4 h-4 shrink-0 animate-spin" />}
        {incoming ? t('challengeResults.acceptShort') : t('challengeResults.addFriendShort')}
      </button>
    </OpponentRow>
  );
}

export default ChallengeBackButton;
