/**
 * Admin restriction gate for social sends from the game server (messages, friend asks, challenges).
 * Fails open on a lookup error, like isBlocked, so a database hiccup never breaks chat.
 */
import { getSupabase } from './supabaseServer';
import logger from '../utils/logger';
import { socialRestriction, type SocialKind } from '@/lib/moderation/restrictions';

export async function isAdminRestricted(senderId: string, targetId: string, kind: SocialKind): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const { restriction, error } = await socialRestriction(supabase, senderId, targetId, kind);
  if (error) logger.warn('MODERATION', `Restriction lookup failed for ${kind}`);
  return restriction !== null;
}
