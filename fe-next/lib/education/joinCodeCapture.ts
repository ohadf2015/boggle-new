/**
 * Keeps a class code typed before the join form is live.
 *
 * On a slow phone a student can type the whole code into the server-rendered
 * field before React takes the page over. #2502 adopts what that field still
 * holds when it mounts, but React can also throw the server field away and
 * build a fresh, empty one (a hydration mismatch makes it client-render the
 * boundary), and a keystroke that lands while the page script is still loading
 * reaches no handler at all. Either way the cells stayed blank and the name step
 * never opened: the phone post-deploy smoke on /en/join failed so again after
 * the Dec 14 deploy (8d247d0e), with #2502 live and no code lookup sent.
 *
 * This inline script runs as the page is parsed, before any app code. It notes
 * the field's value on every input event in a window slot; the field takes it
 * when it mounts and clears it whenever React itself handled a keystroke, so the
 * slot only ever holds typing React never saw.
 */

/** Marks the code field for the capture script. */
export const JOIN_CODE_INPUT_ATTR = 'data-join-code-input';

const SLOT = '__lcJoinCodeTyped';
const ONCE = '__lcJoinCodeCapture';

/** First-party, idempotent; the CSP allows inline scripts (see the root layout's boot guard). */
export const JOIN_CODE_CAPTURE_SCRIPT = `(function(){if(window.${ONCE})return;window.${ONCE}=1;document.addEventListener('input',function(e){var t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('${JOIN_CODE_INPUT_ATTR}'))window.${SLOT}=t.value},true)})();`;

type CaptureWindow = Window & { [SLOT]?: string };

/** What was typed before React could hear it, once; then it is forgotten. */
export function takeTypedJoinCode(): string {
  if (typeof window === 'undefined') return '';
  const w = window as CaptureWindow;
  const typed = typeof w[SLOT] === 'string' ? w[SLOT]! : '';
  delete w[SLOT];
  return typed;
}

/** React handled the field itself: nothing is pending. */
export function forgetTypedJoinCode(): void {
  if (typeof window === 'undefined') return;
  delete (window as CaptureWindow)[SLOT];
}
