/**
 * "Send me my class link": a new teacher who made a class away from their students emails themselves the join link,
 * a QR code and a first-lesson how-to, to open in class. One send per class per day (teacher_lifecycle_sends).
 */
import { classroomJoinUrl, inviteLocale, joinAddressForDisplay } from './classroomInvitePayload';
import { TEACHER_EMAIL_SITE, teacherEmailUrl } from '@/lib/email/templates/teacherEmailLayout';

export const CLASS_LINK_KIND = 'class_link';
export const CLASS_LINK_CAMPAIGN = 'class_link';

export function classLinkPeriodKey(classroomId: string, now: Date): string {
  return `classroom:${classroomId}:${now.toISOString().slice(0, 10)}`;
}

export interface ClassLinkUrlArgs {
  locale: string;
  classLanguage: string | null | undefined;
  classroomId: string;
  joinCode: string;
  className: string;
}

/** Students join in the class's language; the teacher's own pages stay in theirs and carry the email's campaign. */
export function classLinkUrls({ locale, classLanguage, classroomId, joinCode, className }: ClassLinkUrlArgs) {
  const joinUrl = classroomJoinUrl(TEACHER_EMAIL_SITE, inviteLocale(classLanguage, locale), joinCode);
  return {
    joinUrl,
    joinDisplay: joinAddressForDisplay(joinUrl),
    gameUrl: teacherEmailUrl(locale, '/education/classroom-game', CLASS_LINK_CAMPAIGN, { classroomId }),
    sheetUrl: teacherEmailUrl(locale, '/teacher/join-sheet', CLASS_LINK_CAMPAIGN, { code: joinCode, name: className.slice(0, 60) }),
  };
}
