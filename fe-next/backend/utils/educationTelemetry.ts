/**
 * Education server telemetry — payload builders + a host-tagging emitter.
 *
 * WHY THIS EXISTS
 * ---------------
 * Every real classroom practice completion is written by the Socket.IO backend
 * (`classroomGamePersistence.ts`), not by the browser. The React-side
 * `edu_practice_complete` / `edu_error` calls in `PracticeSessionProvider` only
 * run on `/[locale]/student/lessons/[id]`, a route that saw 5 pageviews from 2
 * users in 180 days and has never produced a completed session. So the
 * education funnel was instrumented on the dead surface and blind on the live
 * one. This module instruments the live one.
 *
 * THE `$host` RULE — do not remove it
 * -----------------------------------
 * This PostHog project is shared by ~12 apps, so EVERY dashboard, funnel and
 * saved query filters `properties.$host = 'www.lexiclash.live'`. posthog-js
 * derives `$host` from the browser; posthog-node does NOT set it at all.
 * Measured on production 2026-09-15: 2,419 `mp_player_dropped` and 4
 * `email_subscribed` events — the only server-emitted events with volume — have
 * `$host = NULL`, i.e. the whole backend channel is invisible to every query
 * that has ever been run against it. Emitting through `captureEduServerEvents`
 * is what keeps education events out of that hole; a bare
 * `getPostHogServer()?.capture()` puts them straight back into it.
 *
 * Shape follows `mpDropTelemetry.ts`: pure builders (trivially unit-testable),
 * with the single I/O function kept thin and non-throwing — analytics must
 * never break a live classroom.
 */

import { randomUUID } from 'node:crypto';
import { getPostHogServer } from '@/lib/posthog';
import { shouldSkipQaMoneyCapture } from '@/lib/education/qaMoneyCapture';
// Extensionless relative specifiers on purpose. Anything under `backend/` that
// becomes reachable from an `app/api/**/route.ts` gets webpack-bundled, and a
// `.js` relative specifier passes tsx, tsc, vitest and eslint while breaking
// ONLY `npm run build` — the slowest possible place to find out.
import type { ClassroomGame } from '../modules/classroomGameTypes';
import logger from './logger';
import { classroomRosterCount } from '../modules/classroomRosterCount';

/**
 * The host every LexiClash dashboard filters on. Derived from the deployed app
 * URL so a preview deployment tags itself honestly rather than masquerading as
 * production, with the production hostname as the fallback.
 */
export function normalizeAnalyticsHost(raw: string | undefined): string {
  if (!raw) return 'www.lexiclash.live';
  try {
    const host = new URL(raw).hostname.toLowerCase();
    // The browser always stamps www; an apex app URL split every server step off the www funnel.
    if (!host || host === 'lexiclash.live') return 'www.lexiclash.live';
    return host;
  } catch {
    return 'www.lexiclash.live';
  }
}

export const EDU_ANALYTICS_HOST = normalizeAnalyticsHost(process.env.NEXT_PUBLIC_APP_URL);

export interface EduServerEvent {
  distinctId: string;
  event: string;
  properties: Record<string, unknown>;
}

export interface EduEventContext {
  /**
   * Whether this actor is a QA/automation account. Rides the event so the
   * teacher funnel can exclude test traffic with a property filter instead of
   * the hand-built email patterns that the 2026-09-12 purge had to reconstruct
   * by hand. See `.claude/rules/70-test-accounts.md`.
   */
  isTestAccount: boolean;
}

/**
 * Per-player outcome the completion event reports.
 *
 * The `...Count` suffixes are load-bearing, not verbosity. The
 * `practice_sessions.results` blob written a few lines away in
 * `classroomGamePersistence.ts` has its OWN `lessonWordsFound` and
 * `lessonWordsAsked`, and there they are `string[]`. Naming these the same
 * would leave a repo-wide grep showing one identifier as both a number and a
 * string array, which reads as "the type changed under me" to whoever finds it
 * while debugging something else entirely.
 */
export interface ClassroomPlayerOutcome {
  userId: string;
  score: number;
  xpEarned: number;
  /** How many lesson words this player found. */
  lessonWordsFoundCount: number;
  /** How many lesson words the game actually put in front of them. */
  lessonWordsAskedCount: number;
  isTestAccount: boolean;
}

function gameModeOf(game: ClassroomGame): string {
  return game.settings?.gameMode ?? 'classic';
}

/**
 * `edu_classroom_game_started` — the moment a teacher's class actually starts
 * playing. Keyed on the teacher, because the question this answers is "which
 * modes do teachers run in class, and how big are the classes".
 *
 * Returns null for a game with no classroom, rather than emitting an event whose
 * `classroom_id` is empty — a null classroom_id in the funnel is worse than no
 * row, because it looks like data.
 */
export function buildClassroomGameStartedEvent(
  game: ClassroomGame,
  ctx: EduEventContext
): EduServerEvent | null {
  if (!game?.classroomId) return null;

  return {
    distinctId: game.teacherId,
    event: 'edu_classroom_game_started',
    properties: {
      classroom_id: game.classroomId,
      game_code: game.gameCode,
      game_mode: gameModeOf(game),
      player_count: classroomRosterCount(game),
      lesson_count: game.lessonIds?.length ?? 0,
      is_test_account: ctx.isTestAccount,
    },
  };
}

/**
 * `edu_classroom_game_completed` — one event per STUDENT, so the classroom
 * session joins end to end against the browser-side events that same student
 * already emits. `distinctId` is the Supabase auth user id, which is exactly
 * what `identifyUserForAnalytics` passes to `posthog.identify()`, so the person
 * merges instead of forking into an orphan.
 */
export function buildClassroomGameCompletedEvents(
  game: ClassroomGame,
  outcomes: ClassroomPlayerOutcome[]
): EduServerEvent[] {
  if (!game?.classroomId || !outcomes?.length) return [];

  const gameMode = gameModeOf(game);

  return outcomes.map((o) => ({
    distinctId: o.userId,
    event: 'edu_classroom_game_completed',
    properties: {
      classroom_id: game.classroomId,
      game_code: game.gameCode,
      game_mode: gameMode,
      lesson_count: game.lessonIds?.length ?? 0,
      score: o.score,
      xp_earned: o.xpEarned,
      // The EVENT property names stay as they are — they are the PostHog
      // taxonomy and renaming them would orphan any query already written
      // against them. Only the TypeScript field names carry the suffix.
      lesson_words_found: o.lessonWordsFoundCount,
      lesson_words_asked: o.lessonWordsAskedCount,
      // null, never NaN — a NaN silently breaks PostHog aggregations.
      lesson_accuracy:
        o.lessonWordsAskedCount > 0
          ? o.lessonWordsFoundCount / o.lessonWordsAskedCount
          : null,
      // The live roster is often already emptied at teardown; outcomes are who was recorded.
      player_count: outcomes.length,
      is_test_account: o.isTestAccount,
    },
  }));
}

/**
 * Server-side Growth Radar twins (t_44f87dd2). Growth Radar ingests this
 * PostHog project but accepts only `growth:*` names (plus a small bare-game
 * allowlist), so the bare `edu_classroom_game_started` /
 * `edu_classroom_game_completed` events below never reach its funnels — and
 * those two are the terminal steps of the teacher activation funnel (class
 * created → code copied → first student → CLASS GAME) that gates every
 * Teacher Pro ask. Events on this allowlist are captured twice: the bare
 * canonical name (unchanged — existing dashboards keep working) and a
 * `growth:<name>` twin with the same distinctId and properties, which the
 * PostHog→Growth Radar import then picks up. The twin is emitted from the
 * single I/O chokepoint rather than the builders, so a caller can never send
 * one without the other.
 */
const GROWTH_TWIN_EVENTS: ReadonlySet<string> = new Set([
  'edu_classroom_game_started',
  'edu_classroom_game_completed',
  // Student join funnel — emitted (with education_join_*) by the signed-in
  // invite auto-join in lib/education/signedInJoin.ts, which bypasses the
  // client telemetry mirror. Same privacy rule: classroom_id only.
  'student_join_started',
  'student_join_completed',
  // Teacher activation funnel — the first_classroom step is emitted by
  // app/api/education/classroom/create through this chokepoint, so its
  // growth:* twin is guaranteed to ride with the bare name (the onboarding /
  // first_assignment / completed steps mirror client-side via
  // trackGrowthEvent instead).
  'teacher_activation_funnel_step',
  'teacher_activation_funnel_completed',
  // Server-canonical activation steps; the browser copies were renamed so each counts once.
  'edu_classroom_created',
  'edu_first_student_joined',
  'edu_teacher_second_live_game_day',
  // Paying-teacher funnel. Server-only, same chokepoint as signup_completed.
  'teacher_funnel_step',
  // Teacher Pro upgrade demonstrated-value CTAs.
  'teacher_pro_upgrade_shown',
  'teacher_pro_upgrade_clicked',
]);

/**
 * The ONLY way education server events should reach PostHog. Stamps `$host` on
 * every one (see the module header) and swallows transport failures — a dead
 * analytics endpoint must never take a classroom down with it.
 */
/**
 * The PostHog "Internal / Test users" cohort (the project's test-account
 * filter) matches the PERSON property `$internal_or_test_user`. Events carried
 * `is_test_account` but nothing set the person property, so the cohort held 0
 * people and "filter out test users" filtered nothing. Flag the person here.
 */
function testPersonFlag(props: Record<string, unknown> | undefined): Record<string, unknown> {
  if (props?.is_test_account !== true || props.$process_person_profile === false) return {};
  const prior = props.$set && typeof props.$set === 'object' ? (props.$set as Record<string, unknown>) : {};
  return { $set: { ...prior, $internal_or_test_user: true } };
}

export function captureEduServerEvents(events: EduServerEvent[]): void {
  if (!events?.length) return;

  const client = getPostHogServer();
  if (!client) return;

    for (const ev of events) {
      if (shouldSkipQaMoneyCapture(ev.event, {
        email: typeof ev.properties?.email === 'string' ? ev.properties.email : null,
        isTestAccount: ev.properties?.is_test_account === true,
      })) continue;
    const names = GROWTH_TWIN_EVENTS.has(ev.event)
      ? [ev.event, `growth:${ev.event}`]
      : [ev.event];
    for (const eventName of names) {
      try {
        client.capture({
          distinctId: ev.distinctId,
          event: eventName,
          properties: {
            ...ev.properties,
            ...testPersonFlag(ev.properties),
            // Last, so a caller's property bag can never clobber the one thing
            // that decides whether this event is visible at all.
            $host: EDU_ANALYTICS_HOST,
          },
        });
      } catch (err) {
        logger.error(
          'EDU_TELEMETRY',
          `Failed to capture ${eventName}: ${err instanceof Error ? err.message : 'unknown'}`
        );
      }
    }
  }
}

/** Which door turned the student away. The two have different auth rules. */
export type ClassroomJoinDoor = 'join' | 'classroomBanner';

export interface ClassroomJoinRefusal {
  gameCode: string;
  /** Null when the code never resolved to a classroom in the first place. */
  classroomId: string | null;
  /** The server's own reason code, not the string the student was shown. */
  reason: string;
  door: ClassroomJoinDoor;
  /** Supabase auth id, or null for a guest student. */
  actorId: string | null;
  isTestAccount: boolean;
  /** Seconds after the teacher ended, when the record has an end stamp. */
  secondsSinceEnd?: number | null;
}

/**
 * `edu_classroom_join_refused` — a student who was turned away from a live
 * classroom game.
 *
 * WHY THIS EXISTS
 * ---------------
 * A teacher reported on 2026-09-14 that a few students got an error on the same
 * code that worked for the rest of the class. Reconstructing what happened was
 * impossible: a refused student writes no row and, on a school Chromebook that
 * blocks PostHog, emits no browser event either. The 8-student roster against
 * ~5 browser-side `mp_join_outcome` events was the only evidence that anything
 * had gone wrong, and it could not say WHY.
 *
 * The server always sees the refusal, so the server is where the record has to
 * be made. It carries the server's own reason code rather than the student-
 * facing message, because several gates answer "Game not found" deliberately —
 * the seat gate and the ended-session gate both do, so that a stranger probing
 * codes learns nothing. That ambiguity is correct for the student and useless
 * for a teacher, and this is how both can be true at once.
 *
 * A guest has no auth id, so the refusal gets a random id instead of being
 * dropped: an un-attributed refusal still answers "how many children did not
 * get in, and which gate stopped them", which is the question that had no
 * answer at all.
 */
export function buildClassroomJoinRefusedEvent(
  refusal: ClassroomJoinRefusal
): EduServerEvent | null {
  if (!refusal?.gameCode) return null;

  return {
    distinctId: refusal.actorId ?? `anonymous-${randomUUID()}`,
    event: 'edu_classroom_join_refused',
    properties: {
      game_code: refusal.gameCode,
      classroom_id: refusal.classroomId,
      reason: refusal.reason,
      door: refusal.door,
      is_guest: !refusal.actorId,
      is_test_account: refusal.isTestAccount,
      seconds_since_end: refusal.secondsSinceEnd ?? null,
      ...(refusal.actorId ? {} : { $process_person_profile: false }),
    },
  };
}
