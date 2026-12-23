import { describe, it, expect } from 'vitest';
import { guestAskPlan } from '../mpResultsView';

const guest = { isGuest: true, isClassroom: false, noSignup: false };

describe('guestAskPlan', () => {
  it('asks a guest nothing after their first game of the session: only the replay countdown', () => {
    expect(guestAskPlan({ ...guest, sessionGame: 1 })).toEqual({ namePrompt: false, signupLine: false, deferred: true });
  });

  it('shows the name prompt and the sign-up line from game 2 on', () => {
    const both = { namePrompt: true, signupLine: true, deferred: false };
    expect(guestAskPlan({ ...guest, sessionGame: 2 })).toEqual(both);
    expect(guestAskPlan({ ...guest, sessionGame: 7 })).toEqual(both);
  });

  it('never shows the sign-up line in a tournament or on a platform with its own accounts', () => {
    expect(guestAskPlan({ ...guest, noSignup: true, sessionGame: 4 })).toEqual({ namePrompt: true, signupLine: false, deferred: false });
  });

  it('never asks signed-in players or a classroom to sign up', () => {
    const none = { namePrompt: true, signupLine: false, deferred: false };
    expect(guestAskPlan({ ...guest, isGuest: false, sessionGame: 4 })).toEqual(none);
    expect(guestAskPlan({ ...guest, isClassroom: true, sessionGame: 4 })).toEqual(none);
  });
});
