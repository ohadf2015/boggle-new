const PUBLISHER_RE = /^ca-pub-\d{10,20}$/;

function sanitizeAdSenseClient(id: string | undefined): string {
  const v = id?.trim() ?? '';
  return PUBLISHER_RE.test(v) ? v : '';
}

/**
 * The AdSense client id (`ca-pub-…`). Env-only — no hardcoded publisher.
 * The previous default was REJECTED_ADSENSE_PUBLISHER (rejected account).
 *
 * Reads BOTH names: the deployment sets `NEXT_PUBLIC_ADSENSE_CLIENT_ID` while this module
 * originally read `NEXT_PUBLIC_ADSENSE_CLIENT`.
 */
export function getAdSenseClient(): string {
  if (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_ADSENSE_CLIENT) {
    return sanitizeAdSenseClient(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
  }
  if (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID) {
    return sanitizeAdSenseClient(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);
  }
  return '';
}

/**
 * The `<meta name="google-adsense-account">` content if (and only if) env names a
 * publisher id. The root layout emits it only then: it is ~60 bytes of HTML and
 * loads no script, and it lets AdSense confirm site ownership for a re-review.
 * (t_02e92b5a removed a *hardcoded* meta; this one is env-only, off by default.)
 */
export function getAdSenseAccountMeta(): string {
  return getAdSenseClient();
}

/** True only when explicitly enabled (and a client id exists). Dark by default. */
export function isAdSenseConfigured(): boolean {
  return (
    typeof process !== 'undefined' &&
    process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true' &&
    getAdSenseClient() !== ''
  );
}
