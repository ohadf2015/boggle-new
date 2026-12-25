import type { Request, Response } from 'express';

/**
 * Next sends no Cache-Control for a route handler that sets none. Browsers rarely reuse such an
 * answer, but the Android app's WebView runs LOAD_CACHE_ELSE_NETWORK: it stores it and serves it
 * until the next deploy clears the cache. For a teacher that means an access or plan status from
 * before the approval or the payment (Dec 21: the plan status was read from the server once in
 * six minutes of page changes).
 *
 * Only a missing header is filled in, so a route that picks its own caching keeps it, and only on
 * the teacher prefixes: other /api answers may be part of offline play.
 */
const TEACHER_API_RE = /^\/api\/(?:education|subscription|teacher)(?:\/|$)/;

export const TEACHER_API_CACHE_CONTROL = 'private, no-store';

export function applyTeacherApiNoStore(req: Request, res: Response, pathname: string): void {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !TEACHER_API_RE.test(pathname)) return;

  // Every response passes here once: node calls writeHead itself when the handler does not.
  const originalWriteHead = res.writeHead.bind(res);
  res.writeHead = ((...args: unknown[]): Response => {
    if (!res.headersSent && !res.hasHeader('Cache-Control') && !args.some(namesCacheControl)) {
      res.setHeader('Cache-Control', TEACHER_API_CACHE_CONTROL);
    }
    return originalWriteHead(...(args as Parameters<Response['writeHead']>)) as Response;
  }) as Response['writeHead'];
}

/** writeHead takes headers as an object or as a flat [name, value, …] list. */
function namesCacheControl(arg: unknown): boolean {
  if (!arg || typeof arg !== 'object') return false;
  const names = Array.isArray(arg) ? arg.flat() : Object.keys(arg);
  return names.some((name) => typeof name === 'string' && name.toLowerCase() === 'cache-control');
}
