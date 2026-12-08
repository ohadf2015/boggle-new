/**
 * Decide whether a guest → authed transition is a countable signup
 * (t_b6131f7d).
 *
 * Supabase anonymous sessions (`signInAnonymously`, minted by
 * lib/education/guestStudent.ts for classroom students) produce a real
 * auth.users row AND a profiles row, so they pass every gate the signup
 * trackers use (user && profile, account < 1h old). Before this guard, an
 * anonymous classroom join fired signup_completed, persisted first-touch
 * attribution and armed the account-first-game goal exactly like a real
 * registration — Growth Radar counted 88 signups vs 49 real accounts in a
 * week, with the excess sitting on classroom days.
 *
 * An anonymous session is NOT a signup. The whole anonymous cohort is skipped
 * here. The upgrade (Google linkIdentity on the same user, see
 * exchangeGoogleOneTapCredential) is where that signup is counted, once —
 * including when the student was already "authenticated" as anonymous, so
 * wasGuest is false.
 */
export function isCountableSignupUser(
  user: { is_anonymous?: boolean | null } | null | undefined,
): boolean {
  if (!user) return false;
  return user.is_anonymous !== true;
}

/**
 * A countable signup is a guest who just got a real account, or an anonymous
 * classroom session that was just replaced by one. The anonymous session
 * itself never counts.
 */
export function shouldCountSignupTransition(input: {
  wasGuest: boolean;
  fromAnonymous: boolean;
  user: { is_anonymous?: boolean | null } | null | undefined;
}): boolean {
  if (!isCountableSignupUser(input.user)) return false;
  return input.wasGuest || input.fromAnonymous;
}
