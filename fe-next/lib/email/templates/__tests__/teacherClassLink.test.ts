import { describe, expect, it } from 'vitest';
import { teacherClassLink } from '../teacherClassLink';
import { classLinkUrls } from '@/lib/education/classLink';

const LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
const QR = [[true, false], [false, true]];
const BASE = { fullName: 'ada lovelace', className: '9c GR', joinCode: 'QX7K2M', classroomId: 'c-1', classLanguage: 'en', qr: QR };
const esc = (url: string) => url.replace(/&/g, '&amp;');

describe('teacherClassLink', () => {
  it('Given a new class, When rendered, Then it names the class and says to open it in class', () => {
    const { subject, html } = teacherClassLink({ ...BASE, locale: 'en' });
    expect(subject).toBe('Your class link for 9c GR');
    expect(html).toContain('Hi Ada,');
    expect(html).toContain('Open this email in class with 9c GR.');
  });

  it('Given the class, When rendered, Then it carries the code tiles, the QR, the join link and three steps', () => {
    const { html } = teacherClassLink({ ...BASE, locale: 'en' });
    const urls = classLinkUrls({ locale: 'en', classLanguage: 'en', classroomId: 'c-1', joinCode: 'QX7K2M', className: '9c GR' });
    expect(html).toContain('data-tile');
    expect(html).toContain('role="img"');
    expect(html).toContain(`href="${urls.joinUrl}"`);
    expect(html).toContain(urls.joinDisplay);
    expect(html.match(/border-radius:15px/g)).toHaveLength(3);
  });

  it('Given the class, When rendered, Then the button opens its game and the second link prints slips, both tagged class_link', () => {
    const { html } = teacherClassLink({ ...BASE, locale: 'en' });
    const urls = classLinkUrls({ locale: 'en', classLanguage: 'en', classroomId: 'c-1', joinCode: 'QX7K2M', className: '9c GR' });
    expect(html).toContain(`href="${esc(urls.gameUrl)}"`);
    expect(html).toContain(`href="${esc(urls.sheetUrl)}"`);
  });

  it('Given no QR could be made, When rendered, Then the email still goes with the link and code', () => {
    const { html } = teacherClassLink({ ...BASE, qr: null, locale: 'en' });
    expect(html).not.toContain('role="img"');
    expect(html).toContain('lexiclash.live/en/join/QX7K2M');
  });

  it.each(LOCALES)('Given %s, When rendered, Then copy is native and clean', (locale) => {
    const { subject, html } = teacherClassLink({ ...BASE, locale });
    expect(html).toContain(`lang="${locale}"`);
    expect(html).not.toMatch(/undefined|\[object|NaN/);
    expect(subject).toContain('9c GR');
    if (locale !== 'en') expect(html).not.toContain('Open my class game');
    if (locale === 'he') expect(html).toContain('dir="rtl"');
  });
});
