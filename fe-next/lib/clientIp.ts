/**
 * Client IP for rate limiting and abuse checks.
 *
 * X-Forwarded-For is a chain: the client can put anything in the left-most
 * entries, and the platform appends the connecting address on the right.
 * Using the first hop lets an attacker rotate identities and bypass a per-IP
 * limit. This helper prefers headers the platform sets itself, and otherwise
 * takes the last X-Forwarded-For hop.
 *
 * Order:
 *   1. x-vercel-forwarded-for (Vercel, not client-controlled)
 *   2. x-real-ip (Vercel / Railway)
 *   3. last x-forwarded-for hop (the one the platform appended)
 *
 * Express on Railway should also `app.set('trust proxy', 1)` so req.ip is the
 * same last hop. Socket.IO does not inherit that setting, so socket handlers
 * must use this helper rather than handshake.address alone.
 */

export type HeaderReader = {
  get(name: string): string | null | undefined;
};

export type NodeHeaderBag = Record<string, string | string[] | undefined>;

function isHeaderReader(headers: HeaderReader | NodeHeaderBag): headers is HeaderReader {
  return typeof (headers as HeaderReader).get === 'function';
}

/** Read a single header as one comma-separated string, or null if missing. */
export function readHeader(headers: HeaderReader | NodeHeaderBag, name: string): string | null {
  if (isHeaderReader(headers)) {
    return headers.get(name) ?? null;
  }
  const raw = headers[name.toLowerCase()] ?? headers[name];
  if (raw == null || raw === '') return null;
  return Array.isArray(raw) ? raw.filter(Boolean).join(',') : raw;
}

/** Strip IPv6-mapped IPv4 and localhost variants so the same client shares one bucket. */
export function normalizeClientIp(ip: string): string {
  const trimmed = ip.trim();
  if (trimmed.startsWith('::ffff:')) return trimmed.slice('::ffff:'.length);
  if (trimmed === '::1') return '127.0.0.1';
  return trimmed;
}

/** The right-most hop in a forwarded-for style header, or null. */
export function lastForwardedHop(value: string | null | undefined): string | null {
  if (!value) return null;
  const parts = value.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  return normalizeClientIp(parts[parts.length - 1]);
}

/**
 * Platform-appended client IP. Returns `'unknown'` when no address is present
 * (callers that have a TCP peer should pass it as `fallback`).
 */
export function clientIpFromHeaders(
  headers: HeaderReader | NodeHeaderBag,
  fallback?: string | null,
): string {
  const vercel = lastForwardedHop(readHeader(headers, 'x-vercel-forwarded-for'));
  if (vercel) return vercel;

  const realIp = lastForwardedHop(readHeader(headers, 'x-real-ip'));
  if (realIp) return realIp;

  const forwarded = lastForwardedHop(readHeader(headers, 'x-forwarded-for'));
  if (forwarded) return forwarded;

  if (fallback) return normalizeClientIp(fallback);
  return 'unknown';
}

/** Express / Node IncomingMessage: headers first, then req.ip, then the socket peer. */
export function clientIpFromExpress(req: {
  headers: NodeHeaderBag;
  ip?: string;
  socket?: { remoteAddress?: string };
}): string {
  return clientIpFromHeaders(req.headers, req.ip || req.socket?.remoteAddress || null);
}
