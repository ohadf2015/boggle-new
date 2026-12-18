import type { EduServerEvent } from '@/backend/utils/educationTelemetry';
import { createAdminClient } from '@/utils/supabase/admin';
import { notifyAdmins } from '@/lib/admin/adminNotifications';
import { refundNotice, unmappedProNotice, yearNotice } from '@/lib/admin/adminEvents';
import { buildPolarOrderPaidEvent, withRevenue } from '@/lib/education/polarRevenue';
import { buildCheckoutCompleteEvent, buildPaidEvent } from '@/lib/education/proFunnelServer';
import { fulfilYearOrder, refundYearOrder } from './yearPlanServer';

export function getYearProductId(): string | null {
  return process.env.POLAR_PRO_YEAR_PRODUCT_ID || null;
}

export function isYearProduct(productId: string | undefined): boolean {
  return !!productId && productId === getYearProductId();
}

interface YearOrder {
  id?: unknown;
  status?: unknown;
  total_amount?: unknown;
  refunded_amount?: unknown;
  metadata?: Record<string, unknown>;
  customer?: { email?: string | null };
}

async function notifySafely(notice: Parameters<typeof notifyAdmins>[0]): Promise<void> {
  try {
    await notifyAdmins(notice);
  } catch (err) {
    console.error('[Polar] year notification threw:', err);
  }
}

/** Only orders move a year. Throws when a write fails, so the webhook answers 500 and Polar sends it again. */
export async function handleYearEvent({ eventType, data, userId, capture }: {
  eventType: string;
  data: YearOrder;
  userId: string | undefined;
  capture: (event: EduServerEvent) => void;
}): Promise<void> {
  if (eventType !== 'order.paid' && eventType !== 'order.refunded') return;
  const orderId = String(data.id ?? '');
  if (!orderId) throw new Error('year order without an id');
  const admin = createAdminClient();
  if (!admin) throw new Error('service role key not configured');
  const payerEmail = data.customer?.email ?? null;

  if (eventType === 'order.refunded') {
    const full = data.status === 'refunded';
    const revoked = full && (await refundYearOrder(orderId, admin));
    const amount = data.refunded_amount;
    await notifySafely(refundNotice({ full, revoked, email: payerEmail, orderId, amountCents: typeof amount === 'number' ? amount : null }));
    return;
  }

  if (typeof data.total_amount !== 'number' || data.total_amount <= 0) return;
  if (!userId) {
    await notifySafely(unmappedProNotice({ eventType, email: payerEmail, subscriptionId: orderId }));
    return;
  }
  const paidBySchool = data.metadata?.paid_by === 'school';
  // A school's payment carries the office's address; the year belongs to the teacher.
  const email = typeof data.metadata?.email === 'string' ? data.metadata.email : payerEmail ?? '';
  const { result } = await fulfilYearOrder({ userId, orderId, email, selfPaid: !paidBySchool }, admin);
  if (result === 'already') return;
  if (result === 'conflict') {
    await notifySafely(yearNotice({ event: 'conflict', orderId, email }));
    return;
  }
  await notifySafely(yearNotice({ event: 'paid', orderId, email, paidBySchool }));
  for (const event of [buildCheckoutCompleteEvent(userId, orderId), buildPaidEvent(userId, orderId), buildPolarOrderPaidEvent(userId, data)]) {
    const tagged = withRevenue(event, data);
    capture({ ...tagged, properties: { ...tagged.properties, plan: 'year', paid_by: paidBySchool ? 'school' : 'teacher' } });
  }
}
