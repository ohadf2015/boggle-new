/**
 * Supabase auth errors that a player can act on, mapped to our own copy.
 *
 * Supabase's leaked-password check (HaveIBeenPwned) answers a sign-up with
 * "Password is known to be weak and easy to guess…". Shown raw, it reads as a
 * strength rule nobody explained, and players kept guessing new passwords.
 */
interface AuthErrorLike {
  message?: string;
  code?: string;
  reasons?: string[];
}

export function signupErrorKey(error: AuthErrorLike | null | undefined): string | null {
  if (!error) return null;
  const message = (error.message || '').toLowerCase();
  if (error.code === 'weak_password' || message.includes('known to be weak') || message.includes('weak password')) {
    return 'auth.inlineSignup.leakedPassword';
  }
  return null;
}
