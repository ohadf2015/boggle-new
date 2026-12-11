/** Teachers' room: shared types for the API routes and the client. Pure, client-safe. */

export const ROOM_KINDS = ['activity', 'tip', 'question', 'lesson'] as const;
export type RoomKind = (typeof ROOM_KINDS)[number];

export const ROOM_LANGUAGES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type RoomLanguage = (typeof ROOM_LANGUAGES)[number];

export const ROOM_GRADES = ['k-2', '3-5', '6-8', '9-12', 'adult'] as const;
export type RoomGrade = (typeof ROOM_GRADES)[number];

export const ROOM_REPORT_REASONS = ['inappropriate', 'spam', 'offensive', 'off_topic'] as const;
export type RoomReportReason = (typeof ROOM_REPORT_REASONS)[number];

export const ROOM_LIMITS = {
  titleMin: 3,
  titleMax: 120,
  bodyMin: 3,
  bodyMax: 4000,
  commentMax: 1000,
  maxLinks: 2,
  pageSize: 30,
} as const;

export interface RoomPost {
  id: string;
  authorName: string | null;
  isMine: boolean;
  kind: RoomKind;
  language: RoomLanguage;
  grade: RoomGrade | null;
  title: string;
  body: string;
  createdAt: string;
  helpfulCount: number;
  commentCount: number;
  markedHelpful: boolean;
  saved: boolean;
  wordList: { id: string; name: string; wordCount: number } | null;
  /** The post this one builds on, when it is still visible. */
  buildsOn: { id: string; title: string } | null;
  /** How many visible posts build on this one. */
  buildCount: number;
  blogSlug: string | null;
  sharePublicly: boolean;
  /** Picked for the public teachers' blog. */
  featured: boolean;
}

export interface RoomComment {
  id: string;
  authorName: string | null;
  isMine: boolean;
  body: string;
  createdAt: string;
}

export type RoomError =
  | 'UNAUTHORIZED'
  | 'TEACHER_ROLE_REQUIRED'
  | 'INVALID_BODY'
  | 'MODERATION'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'FAILED';
