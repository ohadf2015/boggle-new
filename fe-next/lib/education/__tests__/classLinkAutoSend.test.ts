import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), log: vi.fn() } }));
const sendClassLinkEmail = vi.fn();
vi.mock('../classLinkSend', () => ({ sendClassLinkEmail: (...a: unknown[]) => sendClassLinkEmail(...a) }));
const captured: unknown[] = [];
vi.mock('@/backend/utils/educationTelemetry', () => ({ captureEduServerEvents: (e: unknown[]) => captured.push(...e) }));

import { autoSendClassLink, shouldAutoSendClassLink } from '../classLinkAutoSend';

const BASE = { admin: {} as never, user: { id: 't1', email: 'ada@school.org' }, room: { id: 'c1', name: '9c', join_code: 'QX7K2M' }, locale: 'he', isTestAccount: false };

beforeEach(() => {
  vi.clearAllMocks();
  captured.length = 0;
  sendClassLinkEmail.mockResolvedValue({ result: 'sent', sentTo: 'ada@school.org' });
});

describe('autoSendClassLink', () => {
  it('Given a teacher\'s first class, When made, Then the class link is emailed in the page language and logged as class_created', async () => {
    await autoSendClassLink({ ...BASE, classesBefore: 0 });
    expect(sendClassLinkEmail.mock.calls[0][0]).toMatchObject({ trigger: 'auto', locale: 'he', room: { id: 'c1' } });
    expect(captured).toEqual([{ distinctId: 't1', event: 'growth:class_link_send_result', properties: { classroom_id: 'c1', source: 'class_created', result: 'sent' } }]);
  });

  it.each([
    ['a test account', { classesBefore: 0, isTestAccount: true }],
    ['a teacher with 3 classes already', { classesBefore: 3, isTestAccount: false }],
    ['an unreadable class count', { classesBefore: null, isTestAccount: false }],
  ])('Given %s, When a class is made, Then no email goes out', async (_n, over) => {
    expect(shouldAutoSendClassLink(over)).toBe(false);
    await autoSendClassLink({ ...BASE, ...over });
    expect(sendClassLinkEmail).not.toHaveBeenCalled();
    expect(captured).toEqual([]);
  });

  it('Given the send throws, When a class is made, Then it never throws back into class creation', async () => {
    sendClassLinkEmail.mockRejectedValue(new Error('boom'));
    await expect(autoSendClassLink({ ...BASE, classesBefore: 1 })).resolves.toBeUndefined();
  });
});
