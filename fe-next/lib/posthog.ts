/**
 * Server-side PostHog client singleton
 *
 * For use in Server Components, API routes, and server actions.
 * Configured with flushAt: 1 and flushInterval: 0 because
 * serverless functions are short-lived and can't batch events.
 *
 * KEY RESOLUTION: NEXT_PUBLIC_POSTHOG_KEY is the canonical name (it is the
 * project key, safe to expose). The fallbacks exist because prod has
 * historically carried the key under other names (POSTHOG_API_KEY is the
 * build-time personal key for source-map upload — wrong type for capture, but
 * if it is the ONLY name present, a misrouted capture that 401s loudly in the
 * transport log still beats a client that silently returns null). No key at
 * all is a LOUD error, once per process: a silent null here is what made the
 * Teacher Pro return step invisible (brain P0 38ac1a51).
 */

import { randomUUID } from 'node:crypto';
import { PostHog, type EventMessage } from 'posthog-node';
import { codesIn, dropCodeFields } from '@/lib/analytics/hideUrlSecrets';

let posthogInstance: PostHog | null = null;
let missingKeyLogged = false;

function resolveServerKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_POSTHOG_KEY ||
    process.env.POSTHOG_PROJECT_KEY ||
    process.env.POSTHOG_API_KEY ||
    undefined
  );
}

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function hideCodes(event: EventMessage | null): EventMessage | null {
  if (!event) return null;
  const clean = dropCodeFields(event);
  const codes = codesIn(event.properties).map((code) => code.toLowerCase());
  const id = event.distinctId ?? '';
  const parts = id.split(/[^a-z\d]+/i);
  const holdsCode = /^anonymous-[A-Z\d]{4,8}$/.test(id) || parts.some((part) => codes.includes(part.toLowerCase()));
  // An account id can hold four characters that match a room code by chance.
  if (!holdsCode || UUID.test(id)) return clean;
  return { ...clean, distinctId: `anonymous-${randomUUID()}`, properties: { ...clean.properties, $process_person_profile: false } };
}

export function getPostHogServer(): PostHog | null {
  const key = resolveServerKey();
  if (!key) {
    if (!missingKeyLogged) {
      missingKeyLogged = true;
       
      console.error(
        '[posthog-server] No PostHog key configured (looked for NEXT_PUBLIC_POSTHOG_KEY, ' +
          'POSTHOG_PROJECT_KEY, POSTHOG_API_KEY) — every server-side capture is being DROPPED. ' +
          'Education funnel events (checkout_return_landed et al.) never reach PostHog in this state.',
      );
    }
    return null;
  }

  if (!posthogInstance) {
    posthogInstance = new PostHog(key, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com',
      flushAt: 1,
      flushInterval: 0,
      before_send: hideCodes,
    });
  }

  return posthogInstance;
}

/** @internal test-only reset of the singleton + the loud-error latch. */
export function _resetPostHogServer(): void {
  posthogInstance = null;
  missingKeyLogged = false;
}
