/**
 * Smart-time utilities for per-user daily-challenge reminders.
 *
 * The cron uses these to find each user's "usual" play time and schedule
 * a push 30 minutes after it, in their local timezone. All times here are
 * minute-of-day integers in [0, 1440); 1440 wraps back to 0.
 */

const MINUTES_PER_DAY = 1440;

/** Add a (possibly negative, possibly multi-day) delta with mod-1440 wrap. */
export function addMinutesWrap(target: number, delta: number): number {
  const total = ((target + delta) % MINUTES_PER_DAY + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return total;
}

/**
 * `current` falls in [target, target+windowMinutes) on the circular clock.
 * Treats the window as a forward arc — handles midnight wrap without branches.
 */
export function inWindow(current: number, target: number, windowMinutes: number): boolean {
  const diff = (current - target + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return diff < windowMinutes;
}
