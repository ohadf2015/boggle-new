// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { canPromptTeacher, markTeacherPrompted, noteModeSeen, noteTeacherClassDay } from '../feedbackThrottle';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2026-12-13T12:00:00Z');

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('noteModeSeen', () => {
  it('is true only for the first finished game in a mode', () => {
    expect(noteModeSeen('connections')).toBe(true);
    expect(noteModeSeen('connections')).toBe(false);
    expect(noteModeSeen('blast')).toBe(true);
  });

  it('never asks without a mode', () => {
    expect(noteModeSeen(undefined)).toBe(false);
  });

  it('survives a corrupt store', () => {
    window.localStorage.setItem('lc_fb_modes', '{not json');
    expect(noteModeSeen('classic')).toBe(true);
  });
});

describe('teacher budget', () => {
  it('waits for live classes on two different days', () => {
    noteTeacherClassDay(NOW);
    noteTeacherClassDay(NOW + 60_000);
    expect(canPromptTeacher(NOW)).toBe(false);
    noteTeacherClassDay(NOW - 2 * DAY);
    expect(canPromptTeacher(NOW)).toBe(true);
  });

  it('only asks while the latest class is recent', () => {
    noteTeacherClassDay(NOW - 10 * DAY);
    noteTeacherClassDay(NOW - 8 * DAY);
    expect(canPromptTeacher(NOW)).toBe(false);
  });

  it('waits 14 days after an answer or a dismiss', () => {
    noteTeacherClassDay(NOW - DAY);
    noteTeacherClassDay(NOW);
    markTeacherPrompted(NOW);
    window.sessionStorage.clear();
    noteTeacherClassDay(NOW + 13 * DAY);
    expect(canPromptTeacher(NOW + 13 * DAY)).toBe(false);
    noteTeacherClassDay(NOW + 15 * DAY);
    expect(canPromptTeacher(NOW + 15 * DAY)).toBe(true);
  });

  it('asks at most once per visit', () => {
    noteTeacherClassDay(NOW - DAY);
    noteTeacherClassDay(NOW);
    markTeacherPrompted(NOW - 20 * DAY);
    expect(canPromptTeacher(NOW)).toBe(false);
  });
});
