/**
 * Resume checkout after authentication.
 *
 * A guest who hits the 401 checkout wall proves intent to buy before the wall ever
 * shows up — they already clicked "Upgrade Now". Losing that click to a second manual
 * click after they finish signing in is the wall this flag removes: it survives a full
 * page reload (localStorage, not React state) so it also covers a magic-link or
 * email-confirmation click, which authenticates in a fresh navigation, not inside the
 * modal. Timestamped and capped at 15 minutes so a teacher who abandons the auth flow
 * and logs in hours/days later for an unrelated reason never gets an unsolicited
 * redirect to Polar checkout the next time they happen to land on this page.
 */

const RESUME_CHECKOUT_KEY = 'lc_resume_checkout_after_auth';
const RESUME_TRIAL_KEY = 'lc_resume_checkout_trial';
const RESUME_YEAR_KEY = 'lc_resume_checkout_year';
const RESUME_CHECKOUT_TTL_MS = 15 * 60 * 1000;

export function markResumeCheckoutIntent(opts?: { trial?: boolean; year?: boolean }): void {
  try {
    localStorage.setItem(RESUME_CHECKOUT_KEY, String(Date.now()));
    if (opts?.trial) localStorage.setItem(RESUME_TRIAL_KEY, '1');
    else localStorage.removeItem(RESUME_TRIAL_KEY);
    if (opts?.year) localStorage.setItem(RESUME_YEAR_KEY, '1');
    else localStorage.removeItem(RESUME_YEAR_KEY);
  } catch {
    // localStorage unavailable (private mode, etc.) — the teacher just clicks twice.
  }
}

/** Which checkout to resume. Call only after `consumeResumeCheckoutIntent` is true. */
export function consumeResumeTrialFlag(): boolean {
  try {
    const trial = localStorage.getItem(RESUME_TRIAL_KEY) === '1';
    localStorage.removeItem(RESUME_TRIAL_KEY);
    return trial;
  } catch {
    return false;
  }
}

/** Whether the remembered checkout was the one-time year. Call only after `consumeResumeCheckoutIntent` is true. */
export function consumeResumeYearFlag(): boolean {
  try {
    const year = localStorage.getItem(RESUME_YEAR_KEY) === '1';
    localStorage.removeItem(RESUME_YEAR_KEY);
    return year;
  } catch {
    return false;
  }
}

export function clearResumeCheckoutIntent(): void {
  try {
    localStorage.removeItem(RESUME_CHECKOUT_KEY);
    localStorage.removeItem(RESUME_TRIAL_KEY);
    localStorage.removeItem(RESUME_YEAR_KEY);
  } catch {
    // no-op
  }
}

export function consumeResumeCheckoutIntent(): boolean {
  try {
    const raw = localStorage.getItem(RESUME_CHECKOUT_KEY);
    if (!raw) return false;
    localStorage.removeItem(RESUME_CHECKOUT_KEY);
    const setAt = Number(raw);
    return Number.isFinite(setAt) && Date.now() - setAt < RESUME_CHECKOUT_TTL_MS;
  } catch {
    return false;
  }
}
