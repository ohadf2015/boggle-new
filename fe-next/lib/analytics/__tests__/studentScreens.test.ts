// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';

const setConfig = vi.hoisted(() => vi.fn());
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { set_config: setConfig } }));
import { isStudentScreen, recordingStopped, stopRecording } from '../studentScreens';

describe('student screens are never recorded', () => {
  beforeEach(() => { document.documentElement.className = ''; setConfig.mockClear(); });

  it.each(['/en/student', '/he/student/practice', '/join/AB12', '/ru/report/tok', '/en/education/live', '/education/duels/1'])('%s is a student screen', (p) => {
    expect(isStudentScreen(p)).toBe(true);
  });

  it('tells a class game from an arcade room', () => {
    expect(isStudentScreen('/en/multiplayer', '?room=1&classroom=true')).toBe(true);
    expect(isStudentScreen('/en/multiplayer', '?room=1')).toBe(false);
  });

  it.each(['/en', '/en/teacher/reports', '/en/education/student-data', '/en/education/esl-word-games', '/en/daily'])('%s can still be recorded', (p) => {
    expect(isStudentScreen(p)).toBe(false);
  });

  it('stops both recorders once', () => {
    stopRecording();
    stopRecording();
    expect(recordingStopped()).toBe(true);
    expect(setConfig.mock.calls).toEqual([[{ disable_session_recording: true }]]);
  });
});
