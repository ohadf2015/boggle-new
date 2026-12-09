import { resolveRivalDisplayName } from '@/lib/pushDisplayName';
import { translatePush } from '../utils/pushTranslations';
import { mascotImageUrl } from '../services/pushNotificationService';
import { CHALLENGE_RESULT_ENTITY, getUserLocale, triggerPush } from './pushTriggersCore';

/**
 * Notify challenger that their challenge was accepted (N-3)
 */
export async function notifyChallengeAccepted(
  toUserId: string,
  acceptorUsername: string,
  roomCode: string,
  acceptorUserId?: string
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const sender = resolveRivalDisplayName([acceptorUsername], locale);
  return triggerPush(toUserId, 'challenge_accepted', {
    title: translatePush(locale, 'challengeAccepted.title'),
    body: translatePush(locale, 'challengeAccepted.body', { sender }),
    imageUrl: mascotImageUrl('play'),
    data: {
      type: 'challenge_accepted',
      deepLink: `/multiplayer?room=${roomCode}`,
    },
  }, 'both', acceptorUserId);
}

/**
 * Notify challenger that their challenge was declined (N-4)
 */
export async function notifyChallengeDeclined(
  toUserId: string,
  declinerUsername: string,
  declinerUserId?: string
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const sender = resolveRivalDisplayName([declinerUsername], locale);
  return triggerPush(toUserId, 'challenge_declined', {
    title: translatePush(locale, 'challengeDeclined.title'),
    body: translatePush(locale, 'challengeDeclined.body', { sender }),
    imageUrl: mascotImageUrl('crying'),
    data: {
      type: 'challenge_declined',
      deepLink: '/friends',
    },
  }, 'in_app_only', declinerUserId);
}

/**
 * Notify both parties that a friend challenge match is complete (win/loss/tie).
 * Closes the loop so the recipient sees the result outside the live MP screen.
 */
export async function notifyChallengeResult(
  toUserId: string,
  opponentUsername: string,
  outcome: 'win' | 'loss' | 'tie',
  challengeId: string,
  /** The other player's id: gives the in-app banner the opponent's avatar and the Rematch target. */
  opponentUserId?: string,
  /** Final scores from the recipient's side; when present the banner title carries them. */
  scores?: { mine: number; theirs: number },
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const titleKey =
    outcome === 'win' ? 'challengeResult.titleWin' :
    outcome === 'loss' ? 'challengeResult.titleLoss' :
    'challengeResult.titleTie';
  const bodyKey =
    outcome === 'win' ? 'challengeResult.bodyWin' :
    outcome === 'loss' ? 'challengeResult.bodyLoss' :
    'challengeResult.bodyTie';
  const opponent = resolveRivalDisplayName([opponentUsername], locale);
  const scoreParams: Record<string, string> = scores ? { mine: String(scores.mine), theirs: String(scores.theirs) } : {};
  return triggerPush(toUserId, 'challenge_result', {
    title: translatePush(locale, titleKey, { opponent, ...scoreParams }),
    body: scores
      ? translatePush(locale, 'challengeResult.body', { opponent })
      : translatePush(locale, bodyKey, { opponent }),
    imageUrl: mascotImageUrl(outcome === 'win' ? 'celebration' : outcome === 'loss' ? 'crying' : 'play'),
    data: {
      type: 'challenge_result',
      deepLink: '/friends',
      challengeId,
      outcome,
    },
  }, 'both', opponentUserId, CHALLENGE_RESULT_ENTITY);
}

/**
 * Notify friend that an async friend challenge has arrived for them.
 * Spec: fe-next/docs/specs/2026-05-13-friend-challenge-async-design.md §4.6
 * Deep-links to /friend-challenge/{challengeId} so the friend lands on the
 * accept/decline page that shows the target score.
 */
export async function notifyAsyncChallengeReceived(
  toUserId: string,
  fromUsername: string,
  challengeId: string,
  targetScore: number,
  gameMode: string,
  fromUserId?: string,
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const sender = resolveRivalDisplayName([fromUsername], locale);
  return triggerPush(toUserId, 'async_challenge_received', {
    title: translatePush(locale, 'asyncChallenge.received.title', { sender }),
    body: translatePush(locale, 'asyncChallenge.received.body', {
      score: String(targetScore),
      mode: gameMode,
    }),
    imageUrl: mascotImageUrl('play'),
    data: {
      type: 'async_challenge_received',
      deepLink: `/friend-challenge/${challengeId}`,
      challengeId,
      targetScore: String(targetScore),
      gameMode,
    },
  }, 'both', fromUserId);
}

/**
 * Notify a participant of an async friend challenge result (both sides fire).
 * Spec: fe-next/docs/specs/2026-05-13-friend-challenge-async-design.md §4.6
 */
export async function notifyAsyncChallengeResult(
  toUserId: string,
  opponentUsername: string,
  challengeId: string,
  didWin: boolean,
  myScore: number,
  theirScore: number,
  opponentUserId?: string,
): Promise<void> {
  const locale = await getUserLocale(toUserId);
  const isTie = myScore === theirScore;
  const outcome: 'win' | 'loss' | 'tie' = isTie ? 'tie' : didWin ? 'win' : 'loss';
  const titleKey =
    outcome === 'win' ? 'asyncChallenge.result.titleWin'
    : outcome === 'loss' ? 'asyncChallenge.result.titleLoss'
    : 'asyncChallenge.result.titleTie';
  const bodyKey =
    outcome === 'win' ? 'asyncChallenge.result.bodyWin'
    : outcome === 'loss' ? 'asyncChallenge.result.bodyLoss'
    : 'asyncChallenge.result.bodyTie';
  return triggerPush(toUserId, 'async_challenge_result', {
    title: translatePush(locale, titleKey, { opponent: opponentUsername }),
    body: translatePush(locale, bodyKey, {
      opponent: opponentUsername,
      mine: String(myScore),
      theirs: String(theirScore),
    }),
    imageUrl: mascotImageUrl(outcome === 'win' ? 'celebration' : outcome === 'loss' ? 'crying' : 'play'),
    data: {
      type: 'async_challenge_result',
      deepLink: `/friend-challenge/${challengeId}`,
      challengeId,
      outcome,
      mine: String(myScore),
      theirs: String(theirScore),
    },
  }, 'both', opponentUserId);
}
