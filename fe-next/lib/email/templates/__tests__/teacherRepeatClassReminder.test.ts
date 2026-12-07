import { describe, expect, it } from 'vitest';
import { repeatClassGameUrl, teacherRepeatClassReminder } from '../teacherRepeatClassReminder';
import { teacherEmailUrl } from '../teacherEmailLayout';

const LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
const BASE = {
  fullName: 'ada lovelace',
  className: '9c GR',
  joinCode: 'QX7K2M',
  classroomId: 'c-1',
  gameMode: 'vocab-quiz',
  players: 14,
  rounds: 4,
  weeksAgo: 1,
};
const esc = (url: string) => url.replace(/&/g, '&amp;');

describe('teacherRepeatClassReminder', () => {
  it('Given last week\'s lesson, When rendered, Then it names the class, the students and the week', () => {
    const { subject, html } = teacherRepeatClassReminder({ ...BASE, locale: 'en' });
    expect(subject).toBe('Same class, same time: 9c GR?');
    expect(html).toContain('Hi Ada,');
    expect(html).toContain('Last week at this time, 14 students in 9c GR played LexiClash.');
  });

  it('Given a lesson two weeks ago, When rendered, Then it says two weeks', () => {
    const { html } = teacherRepeatClassReminder({ ...BASE, locale: 'en', weeksAgo: 2 });
    expect(html).toContain('Two weeks ago at this time');
  });

  it('Given the class and its last mode, When rendered, Then the main button opens that class in that mode, tagged repeat_class', () => {
    const { html } = teacherRepeatClassReminder({ ...BASE, locale: 'en' });
    const expected = teacherEmailUrl('en', '/education/classroom-game', 'repeat_class', { classroomId: 'c-1', mode: 'vocab-quiz' });
    expect(repeatClassGameUrl('en', 'c-1', 'vocab-quiz')).toBe(expected);
    expect(html).toContain(`href="${esc(expected)}"`);
    expect(html).toContain(esc(teacherEmailUrl('en', '/teacher', 'repeat_class')));
  });

  it('Given an unknown mode, When the link is built, Then it opens the class with no mode rather than a broken one', () => {
    const url = repeatClassGameUrl('he', 'c-1', 'not-a-mode');
    expect(url).toContain('classroomId=c-1');
    expect(url).not.toContain('mode=');
  });

  it('Given the join code, When rendered, Then it shows as letter tiles for the board', () => {
    const { html } = teacherRepeatClassReminder({ ...BASE, locale: 'he' });
    const tiles = html.match(/<table[^>]*dir="ltr"[^>]*><tr>(<td data-tile[\s\S]*?)<\/tr><\/table>/);
    expect(tiles![1].replace(/<[^>]+>/g, '')).toBe('QX7K2M');
  });

  it.each(LOCALES)('Given %s, When rendered, Then copy is native and clean', (locale) => {
    const { subject, html } = teacherRepeatClassReminder({ ...BASE, locale });
    expect(html).toContain(`lang="${locale}"`);
    expect(html).not.toMatch(/undefined|\[object|NaN/);
    expect(subject).toContain('9c GR');
    if (locale !== 'en') expect(html).not.toContain('Start the game');
    if (locale === 'he') expect(html).toContain('dir="rtl"');
  });
});
