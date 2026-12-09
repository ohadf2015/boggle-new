/**
 * Admin Authentication Utilities for Next.js API Routes
 * Validates JWT tokens and verifies admin status via Supabase
 * Supports both Bearer token and cookie-based session authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient, User } from '@supabase/supabase-js';

export interface AdminUser {
  id: string;
  email: string;
  username?: string;
}

export interface AdminAuthResult {
  success: boolean;
  user?: AdminUser;
  error?: string;
  response?: NextResponse;
}

/**
 * Verify admin authentication from Next.js API route request
 * Supports two authentication methods:
 * 1. Bearer token in Authorization header (for API calls)
 * 2. Cookie-based session (for dashboard/browser requests)
 *
 * @param request - Next.js API request
 * @returns Admin auth result with user or error response
 */
export async function verifyAdminAuth(request: NextRequest): Promise<AdminAuthResult> {
  // First try Bearer token authentication
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const result = await verifyBearerToken(authHeader.substring(7));
    if (result.success) {
      return result;
    }
    // If Bearer token provided but invalid, don't fall back to cookie auth
    return result;
  }

  // Fall back to cookie-based session auth
  const cookieResult = await verifyCookieSession();
  if (cookieResult.success) {
    return cookieResult;
  }

  // Neither auth method succeeded
  return {
    success: false,
    error: 'Missing authorization header',
    response: NextResponse.json(
      { error: 'Missing authorization header' },
      { status: 401 }
    ),
  };
}

/**
 * Verify Bearer token authentication
 */
async function verifyBearerToken(token: string): Promise<AdminAuthResult> {
  try {
    const { createAdminClient } = await import('@/utils/supabase/admin');
    const supabase = createAdminClient();
    if (!supabase) throw new Error('Supabase service role not configured');

    // Verify JWT and get user
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return {
        success: false,
        error: 'Invalid token',
        response: NextResponse.json({ error: 'Invalid token' }, { status: 401 }),
      };
    }

    // Check admin status in profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('is_admin, username')
      .eq('id', user.id)
      .single();

    if (profileError || !profile?.is_admin) {
      return {
        success: false,
        error: 'Admin access required',
        response: NextResponse.json(
          { error: 'Admin access required' },
          { status: 403 }
        ),
      };
    }

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email!,
        username: profile.username,
      },
    };
  } catch {
    return {
      success: false,
      error: 'Authentication failed',
      response: NextResponse.json(
        { error: 'Authentication failed' },
        { status: 500 }
      ),
    };
  }
}

export type AdminCookieSession =
  | { ok: true; user: User; username?: string; supabase: SupabaseClient }
  | { ok: false; status: 401 | 403 };

/**
 * Cookie-session admin check that leaves the response to the caller, for routes
 * whose unauthorized bodies differ. Throws propagate. The returned client is the
 * caller's request-scoped (RLS) client.
 */
export async function getAdminCookieSession(): Promise<AdminCookieSession> {
  const { createClient } = await import('@/utils/supabase/server');
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { ok: false, status: 401 };

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('is_admin, username')
    .eq('id', user.id)
    .single();
  if (profileError || !profile?.is_admin) return { ok: false, status: 403 };

  return { ok: true, user, username: profile.username, supabase };
}

async function verifyCookieSession(): Promise<AdminAuthResult> {
  try {
    const session = await getAdminCookieSession();
    if (session.ok) {
      return {
        success: true,
        user: { id: session.user.id, email: session.user.email!, username: session.username },
      };
    }
  } catch {
    // verifyAdminAuth answers every cookie failure with the same 401
  }
  return { success: false };
}
