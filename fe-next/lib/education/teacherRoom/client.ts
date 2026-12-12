import { fetchWithAuth } from '@/utils/authFetch';
import logger from '@/utils/logger';
import type { RoomComment, RoomError, RoomGrade, RoomKind, RoomLanguage, RoomPost, RoomReportReason } from './types';

const BASE = '/api/education/teacher-room';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export type RoomResult<T> = { ok: true; value: T } | { ok: false; error: RoomError; field?: string };

async function call<T>(path: string, init: RequestInit & { requireSession?: boolean } = {}): Promise<RoomResult<T>> {
  try {
    const res = await fetchWithAuth(`${BASE}${path}`, { requireSession: true, ...init });
    const body = (await res.json().catch(() => ({}))) as T & { error?: RoomError; field?: string };
    if (!res.ok) return { ok: false, error: body.error ?? 'FAILED', field: body.field };
    return { ok: true, value: body };
  } catch (err) {
    logger.warn('teacher room request failed', path, err);
    return { ok: false, error: 'FAILED' };
  }
}

export interface FeedQuery {
  language?: RoomLanguage | 'all';
  kind?: RoomKind | 'all';
  mine?: boolean;
  saved?: boolean;
  /** A teachers' blog slug: posts discussing it. */
  blog?: string;
  /** A post id: posts building on it. */
  buildsOn?: string;
  before?: string;
}

export function fetchRoomPosts(q: FeedQuery) {
  const qs = new URLSearchParams();
  if (q.language && q.language !== 'all') qs.set('language', q.language);
  if (q.kind && q.kind !== 'all') qs.set('kind', q.kind);
  if (q.mine) qs.set('mine', '1');
  if (q.saved) qs.set('saved', '1');
  if (q.blog) qs.set('blog', q.blog);
  if (q.buildsOn) qs.set('buildsOn', q.buildsOn);
  if (q.before) qs.set('before', q.before);
  const s = qs.toString();
  return call<{ posts: RoomPost[]; hasMore: boolean }>(`/posts${s ? `?${s}` : ''}`);
}

export interface NewRoomPost {
  kind: RoomKind;
  language: RoomLanguage;
  grade: RoomGrade | null;
  title: string;
  body: string;
  lessonId: string | null;
  buildsOnId: string | null;
  blogSlug: string | null;
  sharePublicly: boolean;
}

export const createRoomPost = (input: NewRoomPost) =>
  call<{ post: RoomPost }>('/posts', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(input) });

export const deleteRoomPost = (id: string) => call<{ ok: true }>(`/posts/${id}`, { method: 'DELETE' });

export const setRoomHelpful = (id: string, helpful: boolean) =>
  call<{ markedHelpful: boolean }>(`/posts/${id}/helpful`, { method: helpful ? 'POST' : 'DELETE' });

export const setRoomSaved = (id: string, saved: boolean) =>
  call<{ saved: boolean }>(`/posts/${id}/save`, { method: saved ? 'POST' : 'DELETE' });

export const fetchRoomComments = (postId: string) => call<{ comments: RoomComment[] }>(`/posts/${postId}/comments`);

export const createRoomComment = (postId: string, body: string) =>
  call<{ comment: RoomComment }>(`/posts/${postId}/comments`, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ body }) });

export const deleteRoomComment = (id: string) => call<{ ok: true }>(`/comments/${id}`, { method: 'DELETE' });

export const reportRoomItem = (kind: 'post' | 'comment', id: string, reason: RoomReportReason, details?: string) =>
  call<{ ok: true }>('/report', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ kind, id, reason, details: details?.trim() || null }) });
