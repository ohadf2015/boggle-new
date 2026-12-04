// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { TEACHER_BAR_CLASS, TEACHER_BAR_HINT_SCRIPT, TEACHER_BAR_KEY, noTeacherBar, teacherBarShown } from '../teacherBarHint';

// Evaluates the exact shipped inline script (a module constant, no input).
const runScript = () => new Function(TEACHER_BAR_HINT_SCRIPT)();
const liveSession = () => localStorage.setItem('sb-abc-auth-token', JSON.stringify({ access_token: 'x' }));

describe('teacher class bar hint', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('given a device that showed the bar and a live session, when the page loads, then the poster holds room for the bar', () => {
    localStorage.setItem(TEACHER_BAR_KEY, '1');
    liveSession();
    runScript();
    expect(document.documentElement.classList.contains(TEACHER_BAR_CLASS)).toBe(true);
  });

  it('given the bar was shown but the session is gone, then no room is held', () => {
    localStorage.setItem(TEACHER_BAR_KEY, '1');
    localStorage.setItem('sb-abc-auth-token', 'null');
    runScript();
    expect(document.documentElement.classList.contains(TEACHER_BAR_CLASS)).toBe(false);
  });

  it('given a signed-in device that never showed the bar, then no room is held', () => {
    liveSession();
    runScript();
    expect(document.documentElement.classList.contains(TEACHER_BAR_CLASS)).toBe(false);
  });

  it('script never contains a closing script tag', () => {
    expect(TEACHER_BAR_HINT_SCRIPT.toLowerCase()).not.toContain('</script');
  });

  it('when the bar shows, then it is remembered and the placeholder is dropped', () => {
    document.documentElement.classList.add(TEACHER_BAR_CLASS);
    teacherBarShown();
    expect(localStorage.getItem(TEACHER_BAR_KEY)).toBe('1');
    expect(document.documentElement.classList.contains(TEACHER_BAR_CLASS)).toBe(false);
  });

  it('when auth answers with no bar, then the hint is forgotten and the placeholder is dropped', () => {
    localStorage.setItem(TEACHER_BAR_KEY, '1');
    document.documentElement.classList.add(TEACHER_BAR_CLASS);
    noTeacherBar();
    expect(localStorage.getItem(TEACHER_BAR_KEY)).toBeNull();
    expect(document.documentElement.classList.contains(TEACHER_BAR_CLASS)).toBe(false);
  });
});
