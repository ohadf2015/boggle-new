import { describe, it, expect } from 'vitest';
import { isFirstRunComplete } from '../homeOnboarding';

const done = { classroomCount: 1, studentCount: 0, inviteCopied: true, liveStarted: true, gamesPlayed: 0 };

describe('isFirstRunComplete', () => {
  it('Given a class, a shared code and a played round, Then the first run is over', () => {
    expect(isFirstRunComplete(done)).toBe(true);
  });

  it('Given any one of the three missing, Then it is not', () => {
    expect(isFirstRunComplete({ ...done, classroomCount: 0 })).toBe(false);
    expect(isFirstRunComplete({ ...done, inviteCopied: false })).toBe(false);
    expect(isFirstRunComplete({ ...done, liveStarted: false })).toBe(false);
  });

  it('Given students already joined, Then the code counts as shared whatever the copy flag says', () => {
    expect(isFirstRunComplete({ ...done, inviteCopied: false, studentCount: 34 })).toBe(true);
  });

  it('Given recent games but an unset flag, Then play history counts as the first round', () => {
    expect(isFirstRunComplete({ ...done, liveStarted: false, gamesPlayed: 2 })).toBe(true);
  });
});
