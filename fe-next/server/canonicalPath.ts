import type { Request, Response, NextFunction } from 'express';
import { sendGateNotFound } from './gateNotFound';

export const ADMIN_CONTEXT_HEADERS = ['x-admin-user-id', 'x-admin-email', 'x-admin-username', 'x-admin-display-name'];

const NON_CANONICAL_PATH = /\\|\/(?:\.|%2e){1,2}(?=\/|$)/i;

export function isCanonicalPath(url: string): boolean {
  return !NON_CANONICAL_PATH.test(url.split(/[?#]/, 1)[0]);
}

/** Express and Next must read a path the same way. */
export function requireCanonicalPath(req: Request, res: Response, next: NextFunction): void {
  if (!isCanonicalPath(req.url)) {
    sendGateNotFound(res, req.method);
    return;
  }
  next();
}
