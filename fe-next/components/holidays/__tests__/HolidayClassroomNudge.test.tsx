import { describe, expect, it } from 'vitest';
import { classroomNudgeHref } from '../HolidayClassroomNudge';

describe('classroomNudgeHref', () => {
  it('Given an English or Hebrew teacher, When a holiday is live, Then the nudge opens the classroom holiday page in their language', () => {
    expect(classroomNudgeHref('en', 'christmas')).toBe('/en/holiday-classroom-games');
    expect(classroomNudgeHref('en', 'hanukkah')).toBe('/en/holiday-classroom-games');
    expect(classroomNudgeHref('he', 'hanukkah')).toBe('/he/mischakei-chanuka-lakita');
  });

  it('Given a language with no classroom page, When Christmas is live, Then the nudge opens the first big-screen game in their language', () => {
    expect(classroomNudgeHref('es', 'christmas')).toBe('/es/holiday-arcade?holiday=christmas&g=splat&mode=tv');
    expect(classroomNudgeHref('he', 'christmas')).toBe('/he/holiday-arcade?holiday=christmas&g=splat&mode=tv');
  });
});
