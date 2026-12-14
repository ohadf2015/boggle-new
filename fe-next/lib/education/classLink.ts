/**
 * "Send me my class link": a new teacher who made a class away from their students emails themselves the join link,
 * a QR code and a first-lesson how-to, to open in class. One send per class per day (teacher_lifecycle_sends).
 */
import { classroomJoinUrl, inviteLocale, joinAddressForDisplay } from './classroomInvitePayload';
import { TEACHER_EMAIL_SITE, teacherEmailUrl } from '@/lib/email/templates/teacherEmailLayout';

export const CLASS_LINK_KIND = 'class_link';
export const CLASS_LINK_CAMPAIGN = 'class_link';
/** Ledger kind for the automatic send right after a class is made: at most once per class, ever. */
export const CLASS_LINK_AUTO_KIND = 'class_link_auto';
/** Query value on the email's teacher links when it went out by itself, so opens can be told apart from tapped sends. */
export const CLASS_LINK_AUTO_SRC = 'auto';

export function classLinkPeriodKey(classroomId: string, now: Date): string {
  return `classroom:${classroomId}:${now.toISOString().slice(0, 10)}`;
}

export function classLinkAutoPeriodKey(classroomId: string): string {
  return `classroom:${classroomId}`;
}

export interface ClassLinkUrlArgs {
  locale: string;
  classLanguage: string | null | undefined;
  classroomId: string;
  joinCode: string;
  className: string;
  /** 'auto' marks the teacher links (src=auto); the students' join link stays clean. */
  trigger?: 'tap' | 'auto';
}

/** Students join in the class's language; the teacher's own pages stay in theirs and carry the email's campaign. */
export function classLinkUrls({ locale, classLanguage, classroomId, joinCode, className, trigger = 'tap' }: ClassLinkUrlArgs) {
  const src: Record<string, string> = trigger === 'auto' ? { src: CLASS_LINK_AUTO_SRC } : {};
  const joinUrl = classroomJoinUrl(TEACHER_EMAIL_SITE, inviteLocale(classLanguage, locale), joinCode);
  return {
    joinUrl,
    joinDisplay: joinAddressForDisplay(joinUrl),
    gameUrl: teacherEmailUrl(locale, '/education/classroom-game', CLASS_LINK_CAMPAIGN, { classroomId, ...src }),
    sheetUrl: teacherEmailUrl(locale, '/teacher/join-sheet', CLASS_LINK_CAMPAIGN, { code: joinCode, name: className.slice(0, 60), ...src }),
  };
}
