// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { classroomForLesson } from '../useTeacherLobbyData';

const lesson = (id: string, classroom_id: string | null) => ({ id, classroom_id }) as never;
const room = (id: string) => ({ id }) as never;

describe('class preselected for a lesson link', () => {
  it('Given a lesson that belongs to the second class, Then that class is picked, not the first', () => {
    expect(classroomForLesson([lesson('l1', 'c2')], [room('c1'), room('c2')], 'l1')).toBe('c2');
  });

  it('Given a lesson with no class (a private list), Then nothing is picked', () => {
    expect(classroomForLesson([lesson('l1', null)], [room('c1')], 'l1')).toBeNull();
  });

  it('Given the lesson belongs to a class the teacher no longer has, Then nothing is picked', () => {
    expect(classroomForLesson([lesson('l1', 'gone')], [room('c1')], 'l1')).toBeNull();
  });

  it('Given no lesson id or an unknown one, Then nothing is picked', () => {
    expect(classroomForLesson([lesson('l1', 'c1')], [room('c1')], undefined)).toBeNull();
    expect(classroomForLesson([lesson('l1', 'c1')], [room('c1')], 'zzz')).toBeNull();
  });
});
