/**
 * Run `fn` after the browser can paint the interaction that scheduled it.
 *
 * A first tap on /he spent ~550ms inside the React chunk before the next paint:
 * the music unlock, Google One Tap arm, and landing auth gate all setState in
 * that pointerdown, and React flushed the mounts (auth modal, signup modal,
 * GSI) on the same turn. `scheduler.yield()` hands the frame back first.
 * `setTimeout` is the fallback where yield is missing (tests, older WebViews).
 */
export function yieldToPaint(fn: () => void): void {
  const sched = (globalThis as { scheduler?: { yield?: () => Promise<unknown> } }).scheduler;
  if (typeof sched?.yield === 'function') {
    void sched.yield().then(fn);
    return;
  }
  setTimeout(fn, 0);
}
