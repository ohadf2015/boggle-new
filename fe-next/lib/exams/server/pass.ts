/**
 * The exam pass: a product of its own, built but switched off. It exists only
 * when POLAR_EXAM_PASS_PRODUCT_ID is set, its price lives in Polar and nowhere
 * in this code, and it never reads or writes Teacher Pro.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/utils/supabase/admin';
import { EXAM } from './store';

export const EXAM_PASS_DAYS = 180;
const DAY_MS = 86_400_000;

export const getExamPassProductId = (): string | null => process.env.POLAR_EXAM_PASS_PRODUCT_ID?.trim() || null;
export const isExamPassProduct = (productId: string | undefined): boolean => !!productId && productId === getExamPassProductId();

interface PassOrder {
  id?: unknown;
  status?: unknown;
  total_amount?: unknown;
  created_at?: unknown;
}

/** Throws when a write fails, so the webhook answers 500 and Polar sends it again. */
export async function handleExamPassEvent(
  { eventType, data, userId }: { eventType: string; data: PassOrder; userId: string | undefined }, db: SupabaseClient | null = createAdminClient(),
): Promise<void> {
  if (eventType !== 'order.paid' && eventType !== 'order.refunded') return;
  const orderId = String(data.id ?? '');
  if (!orderId) throw new Error('exam pass order without an id');
  if (!db) throw new Error('service role key not configured');

  if (eventType === 'order.refunded') {
    if (data.status !== 'refunded') return; // part of the money back keeps the pass
    const { error } = await db.from('exam_passes').update({ refunded_at: new Date().toISOString() }).eq('order_id', orderId).is('refunded_at', null);
    if (error) throw new Error(`exam pass refund failed: ${error.message}`);
    return;
  }
  if (typeof data.total_amount !== 'number' || data.total_amount <= 0) return;
  if (!userId) throw new Error(`exam pass order ${orderId} has no account`);
  const paidAt = typeof data.created_at === 'string' && Number.isFinite(Date.parse(data.created_at)) ? Date.parse(data.created_at) : Date.now();
  const { error } = await db.from('exam_passes').insert({
    order_id: orderId, player_id: userId, exam: EXAM, starts_at: new Date(paidAt).toISOString(), expires_at: new Date(paidAt + EXAM_PASS_DAYS * DAY_MS).toISOString(),
  });
  // The same order delivered twice is one pass.
  if (error && error.code !== '23505') throw new Error(`exam pass save failed: ${error.message}`);
}

/** Access an exam pass gives. Nothing asks yet: the trainer is admin-only. */
export async function hasExamPass(db: SupabaseClient, playerId: string, nowMs: number = Date.now()): Promise<boolean> {
  const { data, error } = await db.from('exam_passes').select('order_id').eq('player_id', playerId).eq('exam', EXAM)
    .is('refunded_at', null).gt('expires_at', new Date(nowMs).toISOString()).limit(1);
  if (error) throw new Error(`exam pass read failed: ${error.message}`);
  return (data ?? []).length > 0;
}
