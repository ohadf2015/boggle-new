import type { TeacherLocale } from '@/lib/education/types';
import { classLinkUrls } from '@/lib/education/classLink';
import { escapeHtml, NEO_COLORS, renderNeoEmail } from '@/lib/email/kit/neoEmail';
import { qrTableHtml, type QrMatrix } from '@/lib/email/kit/qrTable';
import { TEACHER_EMAIL_REPLY_TO, firstName } from './teacherEmailLayout';
import { CLASS_LINK_COPY } from './teacherClassLink.copy';

interface Args {
  fullName: string | null;
  locale: TeacherLocale;
  className: string;
  joinCode: string;
  classroomId: string;
  classLanguage: string | null;
  /** The join link's QR modules; null sends the email without the code picture. */
  qr: QrMatrix | null;
  /** 'auto': sent by itself right after the class was made (own footnote, src=auto on teacher links). */
  trigger?: 'tap' | 'auto';
}

const BODY = 'Arial,Helvetica,sans-serif';

/** QR in a white sticker, its caption, and the link to type, all centred. */
function joinBlock(qr: QrMatrix | null, joinUrl: string, joinDisplay: string, scan: string, orOpen: string): string {
  const code = qr
    ? `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 10px auto;background:${NEO_COLORS.white};border:3px solid ${NEO_COLORS.black};border-radius:10px;"><tr><td style="padding:10px;">${qrTableHtml(qr, { cell: 5, quiet: 2, label: scan })}</td></tr></table>
<p style="margin:0 0 6px 0;font-family:${BODY};font-size:15px;font-weight:700;color:${NEO_COLORS.ink};text-align:center;">${escapeHtml(scan)}</p>`
    : '';
  return `<div style="margin:0 0 22px 0;text-align:center;">${code}
<p dir="ltr" style="margin:0;font-family:${BODY};font-size:15px;color:${NEO_COLORS.ink};text-align:center;">${escapeHtml(orOpen)} <a href="${escapeHtml(joinUrl)}" style="color:${NEO_COLORS.ink};font-weight:700;text-decoration:underline;">${escapeHtml(joinDisplay)}</a></p></div>`;
}

export function teacherClassLink({ fullName, locale, className, joinCode, classroomId, classLanguage, qr, trigger = 'tap' }: Args) {
  const lang: TeacherLocale = CLASS_LINK_COPY[locale] ? locale : 'en';
  const c = CLASS_LINK_COPY[lang];
  const urls = classLinkUrls({ locale: lang, classLanguage, classroomId, joinCode, className, trigger });

  const html = renderNeoEmail({
    lang,
    dir: c.dir,
    preheader: c.preheader,
    accent: 'lime',
    art: 'projector',
    kicker: c.kicker,
    headline: c.headline,
    greeting: c.greeting(firstName(fullName)),
    blocks: [
      { type: 'p', text: c.lead(className), strong: true },
      { type: 'tiles', word: joinCode },
      { type: 'html', html: joinBlock(qr, urls.joinUrl, urls.joinDisplay, c.scan, c.orOpen) },
      { type: 'p', text: c.stepsTitle, strong: true },
      { type: 'steps', items: c.steps },
    ],
    cta: { label: c.cta, href: urls.gameUrl },
    secondary: { label: c.secondary, href: urls.sheetUrl },
    signoff: c.signoff,
    footnote: trigger === 'auto' ? c.footnoteAuto : c.footnote,
  });

  return { subject: c.subject(className), html, replyTo: TEACHER_EMAIL_REPLY_TO };
}
