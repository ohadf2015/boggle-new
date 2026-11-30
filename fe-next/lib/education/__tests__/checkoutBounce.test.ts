import { describe, expect, it } from 'vitest';
import {
  CHECKOUT_ABANDON_REASON_EVENT,
  CHECKOUT_RETURNED_UNPAID_EVENT,
  alreadyRecordedUnpaidReturn,
  checkoutSignalPayload,
  isCheckoutAbandonReason,
  latestAbandonReason,
} from '../checkoutBounce';

describe('checkoutSignalPayload', () => {
  it('records mode as a string and never sets trial:true', () => {
    const payload = checkoutSignalPayload({ mode: 'trial', placement: 'dashboard_pending_checkout', reason: 'school_pays' });
    expect(payload).toEqual({
      product: 'teacher_pro',
      provider: 'polar',
      mode: 'trial',
      placement: 'dashboard_pending_checkout',
      reason: 'school_pays',
    });
    expect(payload).not.toHaveProperty('trial');
    expect(checkoutSignalPayload({ mode: 'nope', reason: 'not-a-reason' })).toEqual({
      product: 'teacher_pro',
      provider: 'polar',
    });
  });

  it('accepts only the five abandon reasons', () => {
    expect(isCheckoutAbandonReason('needed_card')).toBe(true);
    expect(isCheckoutAbandonReason('price')).toBe(true);
    expect(isCheckoutAbandonReason('school_pays')).toBe(true);
    expect(isCheckoutAbandonReason('wanted_pro')).toBe(true);
    expect(isCheckoutAbandonReason('just_looking')).toBe(true);
    expect(isCheckoutAbandonReason('too_expensive')).toBe(false);
    expect(isCheckoutAbandonReason(true)).toBe(false);
  });
});

describe('latestAbandonReason', () => {
  it('keeps the reason stored after this checkout and ignores an older one', () => {
    const startedMs = Date.parse('2026-11-26T04:25:24.000Z');
    expect(
      latestAbandonReason(
        [
          {
            event_type: CHECKOUT_ABANDON_REASON_EVENT,
            created_at: '2026-11-20T00:00:00.000Z',
            payload: { reason: 'price' },
          },
          {
            event_type: CHECKOUT_ABANDON_REASON_EVENT,
            created_at: '2026-11-26T04:26:00.000Z',
            payload: { reason: 'school_pays' },
          },
        ],
        startedMs,
      ),
    ).toBe('school_pays');
    expect(latestAbandonReason([], startedMs)).toBeNull();
  });

  it('treats an unpaid-return row at or after the start as already recorded', () => {
    const startedMs = Date.parse('2026-11-26T04:25:24.000Z');
    expect(
      alreadyRecordedUnpaidReturn(
        [{ event_type: CHECKOUT_RETURNED_UNPAID_EVENT, created_at: '2026-11-26T04:25:36.000Z' }],
        startedMs,
      ),
    ).toBe(true);
    expect(
      alreadyRecordedUnpaidReturn(
        [{ event_type: CHECKOUT_RETURNED_UNPAID_EVENT, created_at: '2026-11-26T04:00:00.000Z' }],
        startedMs,
      ),
    ).toBe(false);
  });
});
