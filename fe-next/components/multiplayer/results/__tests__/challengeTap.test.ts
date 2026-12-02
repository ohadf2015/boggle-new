import { describe, expect, it } from 'vitest';
import { challengeTapDestination } from '../challengeTap';

describe('challengeTapDestination', () => {
  it('opens an in-app challenge only for a signed-in player who already has that rival as a friend', () => {
    expect(challengeTapDestination({ authenticated: true, isGuest: false, hasRivalFriend: true })).toBe('in_app_friend');
  });

  it('one-tap shares when there is no friend rival — the room modal was the dismiss dead-end', () => {
    expect(challengeTapDestination({ authenticated: true, isGuest: false, hasRivalFriend: false })).toBe('one_tap_share');
    expect(challengeTapDestination({ authenticated: false, isGuest: true, hasRivalFriend: false })).toBe('one_tap_share');
    expect(challengeTapDestination({ authenticated: true, isGuest: true, hasRivalFriend: true })).toBe('one_tap_share');
  });
});
