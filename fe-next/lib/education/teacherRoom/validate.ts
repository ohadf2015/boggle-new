// Server-only: pulls in the profanity filter (bad-words), keep it out of client bundles.
import { z } from 'zod';
import { isProfane } from '@/backend/utils/profanityFilter';
import { ROOM_GRADES, ROOM_KINDS, ROOM_LANGUAGES, ROOM_LIMITS, ROOM_REPORT_REASONS, type RoomGrade, type RoomKind, type RoomLanguage, type RoomReportReason } from './types';

export type Validated<T> = { ok: true; value: T } | { ok: false; error: 'INVALID_BODY' | 'MODERATION'; field?: string };

export interface RoomPostInput {
  kind: RoomKind;
  language: RoomLanguage;
  grade: RoomGrade | null;
  title: string;
  body: string;
  lessonId: string | null;
  /** The room post this one builds on (a variation, a reply in post form). */
  buildsOnId: string | null;
  /** The teachers' blog post this one discusses. Checked against real slugs by the route. */
  blogSlug: string | null;
  /** The author offers the post for the public teachers' blog. Only an admin features it. */
  sharePublicly: boolean;
}

const LINK_RE = /\bhttps?:\/\/\S+|\bwww\.\S+/gi;

export function countLinks(text: string): number {
  return text.match(LINK_RE)?.length ?? 0;
}

function profane(text: string): boolean {
  return isProfane(text.replace(/[,.;:!?()"]/g, ' '));
}

const postSchema = z.object({
  kind: z.enum(ROOM_KINDS),
  language: z.enum(ROOM_LANGUAGES),
  grade: z.enum(ROOM_GRADES).nullable().optional(),
  title: z.string(),
  body: z.string(),
  lessonId: z.string().uuid().nullable().optional(),
  buildsOnId: z.string().uuid().nullable().optional(),
  blogSlug: z.string().regex(/^[a-z0-9-]{1,80}$/).nullable().optional(),
  sharePublicly: z.boolean().optional(),
});

function lengthField(value: string, min: number, max: number): boolean {
  return value.length >= min && value.length <= max;
}

export function validateRoomPost(raw: unknown): Validated<RoomPostInput> {
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: 'INVALID_BODY', field: String(parsed.error.issues[0]?.path[0] ?? '') };
  const title = parsed.data.title.trim();
  const body = parsed.data.body.trim();
  if (!lengthField(title, ROOM_LIMITS.titleMin, ROOM_LIMITS.titleMax)) return { ok: false, error: 'INVALID_BODY', field: 'title' };
  if (!lengthField(body, ROOM_LIMITS.bodyMin, ROOM_LIMITS.bodyMax)) return { ok: false, error: 'INVALID_BODY', field: 'body' };
  if (profane(title)) return { ok: false, error: 'MODERATION', field: 'title' };
  if (profane(body) || countLinks(body) > ROOM_LIMITS.maxLinks) return { ok: false, error: 'MODERATION', field: 'body' };
  return {
    ok: true,
    value: {
      kind: parsed.data.kind,
      language: parsed.data.language,
      grade: parsed.data.grade ?? null,
      title,
      body,
      lessonId: parsed.data.lessonId ?? null,
      buildsOnId: parsed.data.buildsOnId ?? null,
      blogSlug: parsed.data.blogSlug ?? null,
      sharePublicly: parsed.data.sharePublicly ?? false,
    },
  };
}

export function validateRoomComment(raw: unknown): Validated<{ body: string }> {
  const parsed = z.object({ body: z.string() }).safeParse(raw);
  if (!parsed.success) return { ok: false, error: 'INVALID_BODY', field: 'body' };
  const body = parsed.data.body.trim();
  if (!lengthField(body, 1, ROOM_LIMITS.commentMax)) return { ok: false, error: 'INVALID_BODY', field: 'body' };
  if (profane(body) || countLinks(body) > ROOM_LIMITS.maxLinks) return { ok: false, error: 'MODERATION', field: 'body' };
  return { ok: true, value: { body } };
}

export function validateRoomReport(raw: unknown): Validated<{ kind: 'post' | 'comment'; id: string; reason: RoomReportReason; details: string | null }> {
  const parsed = z
    .object({ kind: z.enum(['post', 'comment']), id: z.string().uuid(), reason: z.enum(ROOM_REPORT_REASONS), details: z.string().max(500).nullable().optional() })
    .safeParse(raw);
  if (!parsed.success) return { ok: false, error: 'INVALID_BODY' };
  return { ok: true, value: { ...parsed.data, details: parsed.data.details?.trim() || null } };
}
