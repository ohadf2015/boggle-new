import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedCronRequest } from '@/lib/cronAuth';
import logger from '@/utils/logger';
import { getSupabaseAdmin } from '@/lib/email';
import { refreshBouncingAddresses } from '@/lib/email/bouncingAddresses';
import { loadLifecycleAudience, reachFor, sendLifecycleEmail } from '@/lib/email/lifecycleUnsubscribe';
import { teacherRepeatClassReminder } from '@/lib/email/templates/teacherRepeatClassReminder';
import { asTeacherLocale } from '@/lib/education/day2ValueEmail';
import {
  EMAIL_WINDOW,
  REAL_CLASS_MIN_PLAYERS,
  REPEAT_LOOKBACK_MS,
  repeatPeriodKey,
  repeatSlots,
  type RepeatRound,
  type RepeatSlot,
} from '@/lib/education/repeatClass';
import { claimSend, lastSendAt, loadLedger, releaseSend, writeHeartbeat } from '@/lib/education/lifecycleLedger';
import { fetchInChunks } from '@/lib/education/pro/fetchAll';
import { captureApiError } from '@/utils/sentry';
import { withCronLock } from '@/backend/redis/locking';

export const maxDuration = 120;

const JOB = 'teacher-repeat-class';
const REPEAT_CLASS_KIND = 'repeat_class';
const ROUND_LIMIT = 5000;
const SEND_BUDGET_MS = 90_000;
/** At most one of these per teacher a day, even with several classes due. */
const TEACHER_GAP_MS = 20 * 60 * 60_000;
/** A lesson the teacher booked near this slot already gets its own reminder. */
const BOOKED_NEAR_MS = 3 * 60 * 60_000;

interface ClassroomRow {
  id: string;
  teacher_id: string | null;
  name: string;
  join_code: string;
}

interface AccessRow {
  user_id: string | null;
  email: string | null;
  full_name: string | null;
  locale: string | null;
}

/** The soonest due class per teacher. */
function onePerTeacher(slots: RepeatSlot[]): RepeatSlot[] {
  const seen = new Set<string>();
  return slots.filter((s) => (seen.has(s.teacherId) ? false : (seen.add(s.teacherId), true)));
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Runs every 15 minutes, so every email job finds the bounce reading ready soon after a deploy.
  void refreshBouncingAddresses();

  try {
    const locked = await withCronLock(JOB, 120_000, async () => {
      const supabase = getSupabaseAdmin();
      if (!supabase) throw new Error('no service-role client');
      const started = Date.now();
      const now = new Date();

      const { data, error } = await supabase
        .from('classroom_rounds')
        .select('classroom_id, teacher_id, started_at, player_count, game_mode')
        .gte('started_at', new Date(now.getTime() - REPEAT_LOOKBACK_MS).toISOString())
        .gte('player_count', REAL_CLASS_MIN_PLAYERS)
        .order('started_at', { ascending: true })
        .limit(ROUND_LIMIT);
      if (error) throw new Error(`classroom_rounds select failed: ${error.message}`);
      const slots = repeatSlots((data ?? []) as RepeatRound[], now.getTime(), EMAIL_WINDOW);
      if (slots.length === 0) {
        await writeHeartbeat(supabase, JOB, { due: 0, sent: 0 }, now);
        return { due: 0, sent: 0, skipped: 0, failed: 0 };
      }

      const teacherIds = [...new Set(slots.map((s) => s.teacherId))];
      const classIds = [...new Set(slots.map((s) => s.classroomId))];
      const [rooms, access, profiles, plans, ledger] = await Promise.all([
        fetchInChunks<ClassroomRow>(supabase, 'classrooms', 'id, teacher_id, name, join_code', 'id', classIds),
        fetchInChunks<AccessRow>(
          supabase, 'teacher_access_requests', 'id, user_id, email, full_name, locale', 'user_id', teacherIds,
          [{ op: 'eq', column: 'status', value: 'approved' }],
        ),
        fetchInChunks<{ id: string; is_test_account: boolean | null }>(supabase, 'profiles', 'id, is_test_account', 'id', teacherIds),
        fetchInChunks<{ classroom_id: string; lesson_at: string }>(supabase, 'teacher_lesson_plans', 'classroom_id, lesson_at', 'classroom_id', classIds),
        loadLedger(supabase, teacherIds),
      ]);
      if (rooms.error) throw new Error(`classrooms select failed: ${rooms.error.message}`);
      if (access.error) throw new Error(`teacher_access_requests select failed: ${access.error.message}`);
      if (profiles.error) throw new Error(`profiles select failed: ${profiles.error.message}`);
      if (plans.error) throw new Error(`teacher_lesson_plans select failed: ${plans.error.message}`);

      const roomById = new Map(rooms.data.map((r) => [r.id, r]));
      const contactById = new Map<string, AccessRow>();
      for (const row of access.data) if (row.user_id && row.email && !contactById.has(row.user_id)) contactById.set(row.user_id, row);
      const testIds = new Set(profiles.data.filter((p) => p.is_test_account).map((p) => p.id));
      const booked = (s: RepeatSlot) =>
        plans.data.some((p) => p.classroom_id === s.classroomId && Math.abs(Date.parse(p.lesson_at) - s.nextMs) < BOOKED_NEAR_MS);
      const sentRecently = (s: RepeatSlot) => {
        const last = lastSendAt(ledger, s.teacherId, (k) => k === REPEAT_CLASS_KIND);
        return Boolean(last && now.getTime() - Date.parse(last) < TEACHER_GAP_MS);
      };

      const skips: Record<string, number> = {
        test: 0, noClass: 0, noEmail: 0, booked: 0, recent: 0, unsubscribed: 0, unreachable: 0, alreadySent: 0,
      };
      const eligible = onePerTeacher(slots.filter((s) => {
        const room = roomById.get(s.classroomId);
        if (testIds.has(s.teacherId)) skips.test++;
        else if (!room || room.teacher_id !== s.teacherId) skips.noClass++;
        else if (!contactById.has(s.teacherId)) skips.noEmail++;
        else if (booked(s)) skips.booked++;
        else if (sentRecently(s)) skips.recent++;
        else return true;
        return false;
      }));

      const audience = await loadLifecycleAudience(supabase, eligible.map((s) => s.teacherId), { mint: true });
      let sent = 0;
      let failed = 0;
      let deferred = 0;
      for (const slot of eligible) {
        const reach = reachFor(audience, [slot.teacherId]);
        if ('skip' in reach) {
          skips[reach.skip]++;
          continue;
        }
        if (Date.now() - started > SEND_BUDGET_MS) {
          deferred++;
          continue;
        }
        const key = { userId: slot.teacherId, kind: REPEAT_CLASS_KIND, periodKey: repeatPeriodKey(slot) };
        if (!await claimSend(supabase, key)) {
          skips.alreadySent++;
          continue;
        }
        const room = roomById.get(slot.classroomId)!;
        const contact = contactById.get(slot.teacherId)!;
        const locale = asTeacherLocale(null, contact.locale);
        let outcome: { ok: boolean; error?: unknown; skipped?: boolean };
        try {
          const tpl = teacherRepeatClassReminder({
            fullName: contact.full_name,
            locale,
            className: room.name,
            joinCode: room.join_code,
            classroomId: room.id,
            gameMode: slot.gameMode,
            players: slot.players,
            rounds: slot.rounds,
            weeksAgo: slot.weeksAgo,
          });
          outcome = await sendLifecycleEmail({ to: contact.email!, subject: tpl.subject, html: tpl.html, replyTo: tpl.replyTo, locale, token: reach.token });
        } catch (sendError) {
          outcome = { ok: false, error: sendError instanceof Error ? sendError.message : String(sendError) };
        }
        // An address that can't take mail is not a failure: keep the claim, so nothing retries it.
        if (outcome.skipped) continue;
        if (!outcome.ok) {
          failed++;
          logger.error(`[Repeat Class] send failed for ${slot.teacherId}: ${String(outcome.error)}`);
          await releaseSend(supabase, key);
          continue;
        }
        sent++;
      }

      const skipped = Object.values(skips).reduce((a, b) => a + b, 0);
      const summary = { due: slots.length, sent, skipped, failed, deferred, skips };
      await writeHeartbeat(supabase, JOB, summary, now);
      logger.log(`[Repeat Class] ${JSON.stringify(summary)}`);
      return summary;
    });

    if (locked.status === 'skipped') {
      return NextResponse.json({ success: true, skipped: true, reason: 'already-running' });
    }
    return NextResponse.json({ success: true, ...locked.result });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error('[Repeat Class] Error:', message);
    captureApiError(error instanceof Error ? error : new Error(message), '/api/cron/teacher-repeat-class', {
      method: 'POST',
      statusCode: 500,
    });
    return NextResponse.json({ error: 'Failed to send repeat-class reminders' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
