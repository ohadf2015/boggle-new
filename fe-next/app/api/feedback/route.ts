import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import logger from '@/utils/logger';
import { captureApiError } from '@/utils/sentry';
import { checkApiRateLimit, rateLimitResponse, addRateLimitHeaders } from '@/lib/apiRateLimit';
import { withTimeout, EMAIL_COLORS } from '@/lib/email';
import { sendTelegramMessage, sendTelegramPhoto, escapeTelegramMarkdownV2, isTelegramConfigured } from '@/lib/telegram';
import { hideUrlSecrets } from '@/lib/analytics/hideUrlSecrets';
import { awardCoinsServer } from '@/backend/services/economy/awardCoins';
import { getSupabaseAdmin } from '@/lib/admin/server';
import { claimOnce } from '@/lib/server/claimOnce';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { grantPlayerXp, levelUpOf } from '@/backend/modules/xpGrant';
import { describeContext, parsePromptContext, PROMPTED_MIN_CHARS, REPORT_MIN_CHARS, type PromptContext } from '@/lib/feedback/promptContext';

/**
 * Feedback / Bug-Report API
 *
 * Receives in-app bug reports from the "Report a Bug" modal and fans them out
 * to every available channel so the founder actually sees them:
 *   1. Supabase `feedback_reports` (durable record)
 *   2. Telegram (instant founder ping — token+chat live on Railway prod)
 *   3. Resend email fallback
 * Succeeds if ANY channel accepts the report. Anonymous reports allowed.
 */

const FEEDBACK_EMAIL = 'lexiclash.game@gmail.com';

// Stricter than contact: a bug-report click should never be a spam vector.
const FEEDBACK_RATE_LIMIT = {
  maxRequests: 8,
  windowMs: 60 * 60 * 1000, // 1 hour
  blockDurationMs: 6 * 60 * 60 * 1000, // 6 hour block for abuse
};

// Bug report rewards (1 per UTC day per user)
const BUG_REPORT_XP = 100;
const BUG_REPORT_COINS = 25;

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

type FeedbackType = 'bug' | 'feature' | 'general';

const TYPE_META: Record<FeedbackType, { emoji: string; label: string }> = {
  bug: { emoji: '🐞', label: 'Bug Report' },
  feature: { emoji: '💡', label: 'Feature Request' },
  general: { emoji: '💬', label: 'General Feedback' },
};

interface FeedbackFields {
  message: string;
  context: PromptContext | null;
  type: FeedbackType;
  page: string;
  url: string;
  userAgent: string;
  userId: string | null;
  username: string | null;
  email: string | null;
  locale: string;
  viewport: string;
  screen: string;
  touch: number | null;
  platform: string;
  connection: string;
  appVersion: string;
  screenshotDataUrl: string | null;
}

/** Build the founder-facing Telegram message (MarkdownV2, all dynamic parts escaped). */
function buildTelegramMessage(f: FeedbackFields): string {
  const esc = escapeTelegramMarkdownV2;
  const meta = TYPE_META[f.type];
  const userDisplay = f.username ? `${esc(f.username)}\\(${esc(f.userId || '')}\\)` : (f.userId ? esc(f.userId) : '_anonymous_');
  const lines = [
    `${meta.emoji} *New ${esc(meta.label)}*`,
    '',
    esc(f.message),
    '',
    `*Page:* ${esc(f.url || f.page) || '_unknown_'}`,
    `*User:* ${userDisplay}`,
    `*Locale:* ${esc(f.locale) || '_?_'}`,
    ...(f.context ? [`*Asked:* ${esc(describeContext(f.context))}`] : []),
    `*Browser:* ${esc(f.userAgent.slice(0, 180)) || '_?_'}`,
  ];
  if (f.viewport) lines.push(`*Viewport:* ${esc(f.viewport)}`);
  if (f.screen) lines.push(`*Screen:* ${esc(f.screen)}`);
  if (f.connection) lines.push(`*Network:* ${esc(f.connection)}`);
  if (f.touch !== null) lines.push(`*Touch points:* ${f.touch}`);
  if (f.appVersion) lines.push(`*App:* ${esc(f.appVersion)}`);
  if (f.email) lines.push(`*Reply to:* ${esc(f.email)}`);
  if (f.screenshotDataUrl) lines.push('_Screenshot attached above_');
  return lines.join('\n');
}

async function sendEmail(f: FeedbackFields): Promise<boolean> {
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!resend || !fromEmail) {
    logger.log('[Feedback] Resend not configured, skipping email');
    return false;
  }
  const c = EMAIL_COLORS as Record<string, string>;
  const userDisplay = f.username ? `${f.username} (${f.userId})` : (f.userId || 'anonymous');
  const meta = TYPE_META[f.type];
  const screenshotBase64 = f.screenshotDataUrl?.split(',')[1] ?? null;
  try {
    const result = await withTimeout(
      resend.emails.send({
        from: fromEmail,
        to: FEEDBACK_EMAIL,
        ...(f.email ? { replyTo: f.email } : {}),
        subject: `[LexiClash ${f.type === 'bug' ? 'Bug' : f.type === 'feature' ? 'Feature' : 'Feedback'}] ${f.message.replace(/\n/g, ' ').replace(/\r/g, '').slice(0, 60)}`,
        text: `${meta.label}:\n\n${f.message}\n\n${f.context ? `Asked: ${describeContext(f.context)}\n` : ''}Page: ${f.url || f.page}\nUser: ${userDisplay}\nEmail: ${f.email || 'n/a'}\nLocale: ${f.locale}\nViewport: ${f.viewport}\nScreen: ${f.screen}\nPlatform: ${f.platform}\nNetwork: ${f.connection}\nApp: ${f.appVersion}\nBrowser: ${f.userAgent}${screenshotBase64 ? '\nScreenshot: attached' : ''}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: ${c.navy || '#1a1a2e'}; padding: 24px; border-radius: 12px;">
            <h2 style="color: ${c.lime || '#BFFF00'};">${meta.emoji} New ${escapeHtml(meta.label)}</h2>
            <p style="white-space: pre-wrap; color: ${c.white || '#fff'}; line-height: 1.6;">${escapeHtml(f.message)}</p>
            <hr style="border-color: ${c.grayDark || '#333'};" />
            <p style="color: ${c.gray || '#aaa'}; font-size: 13px;">
              ${f.context ? `Asked: ${escapeHtml(describeContext(f.context))}<br/>` : ''}Page: ${escapeHtml(f.url || f.page)}<br/>
              User: ${escapeHtml(userDisplay)}<br/>
              Reply: ${f.email ? escapeHtml(f.email) : 'n/a'}<br/>
              Locale: ${escapeHtml(f.locale)} · Viewport: ${escapeHtml(f.viewport)} · Screen: ${escapeHtml(f.screen)} · Network: ${escapeHtml(f.connection)} · App: ${escapeHtml(f.appVersion)}<br/>
              Browser: ${escapeHtml(f.userAgent)}
              ${screenshotBase64 ? '<br/><em>Screenshot attached to this email.</em>' : ''}
            </p>
          </div>`,
        ...(screenshotBase64
          ? { attachments: [{ filename: 'feedback-screenshot.jpg', content: screenshotBase64 }] }
          : {}),
      }),
      10_000,
      'Resend API timed out after 10 seconds'
    );
    if (result.error) {
      logger.error('[Feedback] Resend error:', result.error);
      return false;
    }
    return true;
  } catch (error) {
    logger.error('[Feedback] Email failed:', error instanceof Error ? error.message : String(error));
    return false;
  }
}

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

/** A failed lookup files the report as anonymous rather than losing it. */
async function sessionUserId(request: NextRequest): Promise<string | null> {
  try {
    return (await getAuthedUser(request))?.id ?? null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const rateLimit = checkApiRateLimit(request, 'feedback', FEEDBACK_RATE_LIMIT);
  if (!rateLimit.success) {
    logger.warn('[Feedback] Rate limit exceeded');
    return rateLimitResponse(rateLimit);
  }

  try {
    const body = await request.json();

    const message = str(body.message, 5000);
    const context = parsePromptContext(body.context);
    if (message.length < (context ? PROMPTED_MIN_CHARS : REPORT_MIN_CHARS)) {
      return NextResponse.json(
        { error: 'Please describe what happened (at least 10 characters).' },
        { status: 400 }
      );
    }

    const rawEmail = str(body.email, 255).toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const rawType = str(body.type, 16);
    const screenshot = typeof body.screenshotDataUrl === 'string' && body.screenshotDataUrl.startsWith('data:image/')
      ? body.screenshotDataUrl.slice(0, 1_200_000)
      : null;
    const fields: FeedbackFields = {
      message,
      context,
      type: rawType === 'feature' || rawType === 'general' ? rawType : 'bug',
      page: hideUrlSecrets(str(body.page, 300)),
      url: hideUrlSecrets(str(body.url, 500)),
      userAgent: str(body.userAgent, 500),
      userId: body.userId ? await sessionUserId(request) : null,
      username: null,
      email: rawEmail && emailRegex.test(rawEmail) ? rawEmail : null,
      locale: str(body.locale, 8),
      viewport: str(body.viewport, 24),
      screen: str(body.screen, 32),
      touch: typeof body.touch === 'number' && body.touch >= 0 && body.touch <= 100 ? Math.round(body.touch) : null,
      platform: str(body.platform, 64),
      connection: str(body.connection, 16),
      appVersion: str(body.appVersion, 32),
      screenshotDataUrl: screenshot,
    };

    // Look up username server-side (do not trust client)
    const supabase = getSupabaseAdmin();
    if (fields.userId && supabase) {
      const { data: prof } = await supabase.from('profiles').select('username').eq('id', fields.userId).single();
      fields.username = prof?.username ?? null;
    }

    // 1. Durable record + reward tracking
    let dbStored = false;
    let shouldReward = false;
    if (supabase) {
      // Check if already rewarded today (UTC). A note answering an in-app
      // question earns nothing: a reward there would buy filler, not feedback.
      if (fields.userId && !fields.context) {
        const todayStart = new Date();
        todayStart.setUTCHours(0, 0, 0, 0);
        const { count } = await supabase
          .from('feedback_reports')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', fields.userId)
          .eq('reward_granted', true)
          .gte('created_at', todayStart.toISOString());
        shouldReward = (count ?? 0) === 0;
      }

      const baseRow = {
        message: fields.message,
        page: fields.page || null,
        user_agent: fields.userAgent || null,
        user_id: fields.userId,
        username: fields.username,
        email: fields.email,
        locale: fields.locale || null,
        viewport: fields.viewport || null,
        app_version: fields.appVersion || null,
        source: 'web',
        status: 'new',
        reward_granted: shouldReward,
        created_at: new Date().toISOString(),
      };
      // Newer schema has `type` + `metadata` jsonb; older doesn't. Try the rich
      // row first, fall back to the base row on any schema mismatch — never
      // lose a report because a migration hasn't run yet.
      const richRow = {
        ...baseRow,
        type: fields.type,
        metadata: {
          url: fields.url || null,
          screen: fields.screen || null,
          touch: fields.touch,
          platform: fields.platform || null,
          connection: fields.connection || null,
          hasScreenshot: !!fields.screenshotDataUrl,
          ...(fields.context ? { context: fields.context } : {}),
        },
      };
      let { error } = await supabase.from('feedback_reports').insert(richRow);
      if (error) {
        // debug, not warn: this fallback is the designed behaviour when the
        // migration hasn't run yet, and the report is still saved below. The real
        // failure (both inserts) is logged as an error a few lines down.
        logger.debug('[Feedback] Rich insert failed, retrying base row:', error.message);
        ({ error } = await supabase.from('feedback_reports').insert(baseRow));
      }
      if (error) {
        logger.error('[Feedback] DB insert error:', error);
        captureApiError(new Error(error.message), '/api/feedback', { method: 'POST', statusCode: 500 });
      } else {
        dbStored = true;
      }
    }

    // Grant reward if qualified (best-effort, never block the response)
    let levelUp: ReturnType<typeof levelUpOf> = null;
    // Reports sent at the same moment all see "not rewarded yet"; one of them gets the claim.
    if (dbStored && shouldReward && fields.userId) {
      shouldReward = (await claimOnce(`bug-report:${fields.userId}:${new Date().toISOString().slice(0, 10)}`, 2 * 24 * 60 * 60)) !== 'taken';
    }
    if (dbStored && shouldReward && fields.userId) {
      try {
        if (supabase) levelUp = levelUpOf(await grantPlayerXp(supabase, fields.userId, BUG_REPORT_XP));
      } catch (err) {
        logger.error('[Feedback] XP grant failed:', err instanceof Error ? err.message : String(err));
      }
      try {
        await awardCoinsServer(fields.userId, BUG_REPORT_COINS, 'bug_report', { source: 'feedback' });
      } catch (err) {
        logger.error('[Feedback] Coin grant failed:', err instanceof Error ? err.message : String(err));
      }
    }

    // 2. Telegram + 3. Email — run in parallel, don't let one block the other.
    // With a screenshot: photo first (short caption), then the full text report
    // so no metadata is lost to Telegram's 1024-char caption limit.
    const sendTelegramReport = async (): Promise<boolean> => {
      if (!isTelegramConfigured()) return false;
      const fullText = buildTelegramMessage(fields);
      if (fields.screenshotDataUrl) {
        const esc = escapeTelegramMarkdownV2;
        const meta = TYPE_META[fields.type];
        const caption = `${meta.emoji} *${esc(meta.label)}*\n${esc(fields.message.slice(0, 700))}`;
        await sendTelegramPhoto(fields.screenshotDataUrl, caption);
        return sendTelegramMessage(fullText);
      }
      return sendTelegramMessage(fullText);
    };
    const [tgSent, emailSent] = await Promise.all([
      sendTelegramReport(),
      sendEmail(fields),
    ]);

    if (!dbStored && !tgSent && !emailSent) {
      return NextResponse.json(
        { error: 'Could not send your report. Please try again shortly.' },
        { status: 500 }
      );
    }

    const response = NextResponse.json({ success: true, rewarded: dbStored && shouldReward, levelUp });
    return addRateLimitHeaders(response, rateLimit, FEEDBACK_RATE_LIMIT.maxRequests);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    logger.error('[Feedback] Unexpected error:', msg);
    captureApiError(error instanceof Error ? error : new Error(String(error)), '/api/feedback', {
      method: 'POST',
      statusCode: 500,
    });
    return NextResponse.json({ error: 'An unexpected error occurred. Please try again.' }, { status: 500 });
  }
}
