/**
 * Where a results "Challenge" tap goes.
 *
 * A room-code modal was the dead end: people tapped Challenge, the modal
 * opened, and every one dismissed it with no share. No in-app friend means
 * one-tap the brag link (the share sheet), never a second screen.
 */
export function challengeTapDestination(input: {
  authenticated: boolean;
  isGuest: boolean;
  hasRivalFriend: boolean;
}): 'in_app_friend' | 'one_tap_share' {
  if (input.authenticated && !input.isGuest && input.hasRivalFriend) return 'in_app_friend';
  return 'one_tap_share';
}
