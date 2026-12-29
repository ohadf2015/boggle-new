import { Resend } from 'resend';
import { withTimeout } from '@/lib/server/routeTimeout';
import { deliverableRecipients, type EmailStream } from './deliverability';

// Every caller (admin grant/approval routes, bulk sends, contact/feedback
// forms) awaits this unbounded otherwise — a slow or hung Resend API call
// then blocks the caller for as long as Resend takes, with no ceiling of its
// own. See lib/education/proGrantServer.ts grantTeacherPro, whose Teacher Pro
// grant requests kept timing out because nothing here (or in the route) ever
// gave up on a stuck send.
const SEND_TIMEOUT_MS = 10000;

interface SendEmailArgs {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  headers?: Record<string, string>;
  /** lifecycle also skips well-known typo domains and addresses that keep bouncing; both skip addresses that cannot take mail. Default transactional. */
  stream?: EmailStream;
}

interface SendEmailResult {
  ok: boolean;
  id?: string;
  error?: string;
  /** True when no Resend call was made because every recipient was undeliverable. */
  skipped?: boolean;
}

let _resend: Resend | null = null;
function getResend(): Resend | null {
  if (_resend) return _resend;
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  _resend = new Resend(key);
  return _resend;
}

export async function sendEmail({ to, subject, html, from, replyTo, headers, stream = 'transactional' }: SendEmailArgs): Promise<SendEmailResult> {
  const resend = getResend();
  if (!resend) {
    console.warn('[sendEmail] RESEND_API_KEY not set; skipping send to', to);
    return { ok: false, error: 'no api key' };
  }
  // A bounce we can predict is one we should not send (GR row 346134): it
  // counts toward the account's bounce rate, and past 4% Resend can pause all mail.
  const recipients = await deliverableRecipients(to, stream);
  if (recipients.length === 0) {
    console.warn('[sendEmail] undeliverable address, not sending:', to);
    return { ok: false, error: 'undeliverable address', skipped: true };
  }
  try {
    const senderEmail = from || process.env.RESEND_FROM_EMAIL || 'LexiClash <noreply@lexiclash.live>';
    const result = await withTimeout(
      resend.emails.send({
        from: senderEmail,
        to: recipients,
        subject,
        html,
        ...(replyTo ? { replyTo } : {}),
        ...(headers ? { headers } : {}),
      }),
      SEND_TIMEOUT_MS,
      () => console.warn('[sendEmail] Resend call exceeded', SEND_TIMEOUT_MS, 'ms; to=', to),
    );
    if (result.error) return { ok: false, error: result.error.message || 'send failed' };
    return { ok: true, id: result.data?.id };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'unknown error' };
  }
}
