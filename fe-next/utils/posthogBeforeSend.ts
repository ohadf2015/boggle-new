/**
 * posthog-js has ONE `before_send` slot, so everything that rewrites or drops an
 * outgoing event composes here.
 *
 * PostHog's rage-click test is purely geometric — 3 clicks inside ~1s within
 * ~30px — which Word Tower's letter row and backspace trip during ordinary fast
 * play (they exist to be tapped that way, see V2Dock). Those taps made Word
 * Tower roughly half of the product's $rageclick events, one player at a time.
 * Surfaces that opt out mark themselves with `data-feedback-ignore-rage="true"`;
 * their clicks are relabeled rather than dropped, so a nonzero
 * `rageclick_by_design` proves the marker reaches the captured element payload
 * at all.
 *
 * The exemption needs the literal `"true"`, not just the attribute. The marker
 * also sits empty-valued on the homepage hero, the board and the daily wheel,
 * while `exp-homepage-click-feedback-v1` (scored on $rageclick for `/en` + `/`)
 * and `exp-wordhunt-clue-shake-v1` (word-hunt daily URLs) are still running —
 * relabeling there would hand both experiments their conversion for free. Those
 * surfaces opt in by setting the value once their experiment has concluded.
 */

import { holdsPrivatePath, hideUrlSecretsDeep } from '@/lib/analytics/hideUrlSecrets';
import { filterEmptyException } from './posthogExceptionFilter';

const MARKER_ATTR = 'attr__data-feedback-ignore-rage';
const MARKER_IN_CHAIN = `${MARKER_ATTR}="true"`;
/** Any value counts here: a tap on a letter is gameplay on every marked surface. */
const MARKED_IN_CHAIN = `${MARKER_ATTR}=`;

interface PostHogEventLike {
  event?: string;
  properties?: Record<string, unknown>;
}

function isByDesignTap(properties: Record<string, unknown> | undefined): boolean {
  // Either shape can reach before_send depending on posthog-js version: the raw
  // $elements array, or the serialized chain.
  const elements = properties?.$elements;
  if (Array.isArray(elements)) {
    return (elements as Array<Record<string, unknown> | null>).some((el) => el?.[MARKER_ATTR] === 'true');
  }
  const chain = properties?.$elements_chain;
  return typeof chain === 'string' && chain.includes(MARKER_IN_CHAIN);
}

/**
 * One autocaptured click per letter tapped was half of all autocapture and told us nothing: the
 * games send their own word and round events.
 */
function isGameTap(event: PostHogEventLike | null): boolean {
  if (event?.event !== '$autocapture') return false;
  const elements = event.properties?.$elements;
  if (Array.isArray(elements)) {
    return (elements as Array<Record<string, unknown> | null>).some((el) => el != null && MARKER_ATTR in el);
  }
  const chain = event.properties?.$elements_chain;
  return typeof chain === 'string' && chain.includes(MARKED_IN_CHAIN);
}

// PostHog rejects these with an ingestion warning when the visitor has no person profile (cookieless / opted-out capture).
const PERSON_ONLY_EVENTS = new Set(['$identify', '$create_alias', '$merge_dangerously', '$groupidentify', '$set', '$set_once']);

export function posthogBeforeSend<T extends PostHogEventLike | null>(event: T): T | null {
  if (event?.event && PERSON_ONLY_EVENTS.has(event.event) && event.properties?.$process_person_profile === false) return null;
  if (isGameTap(event)) return null;
  const kept = filterEmptyException(event);
  if (kept?.event === '$rageclick' && isByDesignTap(kept.properties)) {
    (kept as PostHogEventLike).event = 'rageclick_by_design';
  }
  // The tab title of a join page shows the code.
  if (typeof window !== 'undefined' && holdsPrivatePath(window.location.pathname)) delete kept?.properties?.title;
  // Recorded pages are large and already masked by the recorder's own hook.
  return hideUrlSecretsDeep(kept, '$snapshot_data');
}

/** Flag requests carry the visitor's first address and never pass before_send. */
export function hideFirstAddress(ph: { persistence?: { get_initial_props: () => Record<string, unknown> } }): void {
  const store = ph.persistence;
  if (!store?.get_initial_props) return;
  const read = store.get_initial_props.bind(store);
  store.get_initial_props = () => hideUrlSecretsDeep(read());
}
