const KEY = 'lexi_sign_in_email';
const KEEP_MS = 60 * 60 * 1000;

/** The address a sign-in email was sent to, kept an hour so a failed link can offer a new code in one tap. */
export function rememberSignInEmail(email: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ email, at: Date.now() }));
  } catch { /* storage blocked: they type it again */ }
}

export function recallSignInEmail(now = Date.now()): string {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { email?: unknown; at?: unknown } | null;
    if (typeof saved?.email === 'string' && typeof saved.at === 'number' && now - saved.at < KEEP_MS) return saved.email;
    localStorage.removeItem(KEY);
  } catch { /* storage blocked or unreadable */ }
  return '';
}

export function forgetSignInEmail(): void {
  try {
    localStorage.removeItem(KEY);
  } catch { /* storage blocked */ }
}
