import { describe, expect, it } from 'vitest';
import { CLASS_LINK_CAMPAIGN, CLASS_LINK_KIND, classLinkPeriodKey, classLinkUrls } from '../classLink';

describe('classLink', () => {
  it('Given a class and a moment, When keyed, Then one send per class per UTC day', () => {
    expect(CLASS_LINK_KIND).toBe('class_link');
    expect(classLinkPeriodKey('c-1', new Date('2026-12-10T23:59:00Z'))).toBe('classroom:c-1:2026-12-10');
    expect(classLinkPeriodKey('c-1', new Date('2026-12-11T00:01:00Z'))).toBe('classroom:c-1:2026-12-11');
  });

  it('Given a Hebrew teacher with an English class, When the links are built, Then students join in English and the teacher pages stay Hebrew and tagged', () => {
    const urls = classLinkUrls({ locale: 'he', classLanguage: 'en', classroomId: 'c-1', joinCode: 'QX7K2M', className: '9c GR' });
    expect(urls.joinUrl).toBe('https://www.lexiclash.live/en/join/QX7K2M');
    expect(urls.joinDisplay).toBe('lexiclash.live/en/join/QX7K2M');
    expect(urls.gameUrl).toContain('/he/education/classroom-game?classroomId=c-1');
    expect(urls.gameUrl).toContain(`utm_campaign=${CLASS_LINK_CAMPAIGN}`);
    expect(urls.sheetUrl).toContain('/he/teacher/join-sheet?code=QX7K2M&name=9c%20GR');
    expect(urls.sheetUrl).toContain(`utm_campaign=${CLASS_LINK_CAMPAIGN}`);
  });

  it('Given a class with no known language, When the links are built, Then students join in the teacher\'s language', () => {
    expect(classLinkUrls({ locale: 'es', classLanguage: null, classroomId: 'c', joinCode: 'AB12CD', className: 'x' }).joinUrl).toBe('https://www.lexiclash.live/es/join/AB12CD');
  });
});
