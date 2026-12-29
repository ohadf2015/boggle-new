import { useCallback, useEffect, useRef, useState } from 'react';
import { sendChallengeOpened } from '@/lib/analytics/challengeOpenBeacon';
import type { SeededChallengeLink } from '@/lib/quickPlay/seededChallengeLink';
import type { QuickMode } from './types';

/** A friend's board and the score to beat on it. */
export interface ChallengeInfo {
  id: string;
  mode: QuickMode;
  seed: string;
  challengerName: string;
  challengerScorePct: number;
  /** Signed-in challenger's user id (row-based links only). Drives the
   * add-friend moment on results; null for guest-seeded links. */
  challengerId: string | null;
}

/** Someone played the challenge this player sent. */
export interface AnsweredChallenge {
  name: string;
  theirPct: number;
  yourPct: number;
}

function challengeFromLink(link: SeededChallengeLink): ChallengeInfo {
  return {
    id: '',
    mode: link.mode,
    seed: link.seed,
    challengerName: link.name ?? '',
    challengerScorePct: link.scorePct,
    challengerId: null,
  };
}

/** Resolves null when the request fails or is refused: a challenge is never worth an error screen. */
async function fetchChallenge(query: string) {
  try {
    const res = await fetch(`/api/quick-play/challenge?${query}`);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/**
 * The challenge this visit opened with, from the link itself (`seeded`) or
 * from its saved row (`challengeId`), and news about one the player sent.
 */
export function useQuickChallenge({
  challengeId,
  seeded,
  userId,
  language,
}: {
  challengeId?: string | null;
  seeded: SeededChallengeLink | null;
  userId: string | null;
  language: string;
}) {
  const [challenge, setChallenge] = useState<ChallengeInfo | null>(() => (seeded ? challengeFromLink(seeded) : null));
  /** False while the friend's board is still loading; true even when it can't load. */
  const [ready, setReady] = useState(!challengeId || !!seeded);
  const [answered, setAnswered] = useState<AnsweredChallenge | null>(null);

  // Loop closer: tell the challenger when someone answered their challenge.
  useEffect(() => {
    if (challengeId || !userId) return;
    let cancelled = false;
    void fetchChallenge(`mine=1&lang=${language}`).then((d) => {
      if (cancelled || !d?.answered) return;
      setAnswered({
        name: d.answered.accepterName,
        theirPct: Number(d.answered.accepted_score_pct),
        yourPct: Number(d.answered.challenger_score_pct),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [challengeId, language, userId]);

  // Challenge deep link: lock mode+seed to the friend's board.
  useEffect(() => {
    if (!challengeId) return;
    let cancelled = false;
    void fetchChallenge(`id=${encodeURIComponent(challengeId)}&lang=${language}`).then((d) => {
      if (cancelled) return;
      if (d?.id) {
        const scorePct = Number(d.challenger_score_pct);
        setChallenge({
          id: d.id,
          mode: d.mode,
          seed: d.seed,
          challengerName: d.challengerName,
          challengerScorePct: scorePct,
          // The sender's user id rides the row — without it the results
          // screen could never offer "add {name} as a friend".
          challengerId: typeof d.challenger_id === 'string' ? d.challenger_id : null,
        });
        // SDK capture is queued into opt_out_capturing_by_default and dropped
        // for a recipient who has not accepted cookies. The beacon is the open.
        if (!seeded) sendChallengeOpened({ mode: d.mode, seed: d.seed, scorePct, source: 'row' });
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [challengeId, language, seeded]);

  const reportedLink = useRef(false);
  useEffect(() => {
    if (!seeded || reportedLink.current) return;
    reportedLink.current = true;
    const { mode, seed, score, scorePct } = seeded;
    sendChallengeOpened({ mode, seed, score, scorePct, source: 'link' });
  }, [seeded]);

  /** A challenge is a one-round contract. */
  const clearChallenge = useCallback(() => setChallenge(null), []);

  return { challenge, clearChallenge, ready, answered };
}
