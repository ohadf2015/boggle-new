/**
 * Teacher class bar: room held on the home poster before auth answers.
 *
 * The bar (TeacherClassEntryCard) only knows it is wanted once auth and the
 * profile have loaded, seconds after the poster is on screen. Arriving then, it
 * took a 64px row at the top of the poster and pushed the number, the mascot
 * and the slide down. A teacher's device remembers that it showed the bar; on
 * the next visit an inline script puts a class on <html> before paint (only while a live
 * session is stored), and CSS gives the poster a bar-sized placeholder that the
 * real bar takes over. Anyone else never sees the placeholder.
 */
import { readReturningSignals } from '@/utils/returningVisitor';

export const TEACHER_BAR_KEY = 'lc_home_teacher_bar';
/** Class on <html> while the poster holds room for the bar. */
export const TEACHER_BAR_CLASS = 'home-teacher-bar';

/** Inline <script> body: marks <html> when this device last showed the bar and still holds a live session. */
export const TEACHER_BAR_HINT_SCRIPT =
  '(function(){try{if(window.localStorage.getItem(' +
  JSON.stringify(TEACHER_BAR_KEY) +
  ')!=="1")return;if((' +
  readReturningSignals.toString() +
  ')(window.localStorage,document.cookie,"",[],true))document.documentElement.classList.add(' +
  JSON.stringify(TEACHER_BAR_CLASS) +
  ')}catch(e){}})();';

/** The bar is on screen: keep the hint for the next visit and drop this visit's placeholder. */
export function teacherBarShown(): void {
  try {
    window.localStorage.setItem(TEACHER_BAR_KEY, '1');
  } catch {
    /* storage blocked: no hint next time */
  }
  clearTeacherBarPlaceholder();
}

/** Auth answered and there is no bar for this account: forget the hint. */
export function noTeacherBar(): void {
  try {
    window.localStorage.removeItem(TEACHER_BAR_KEY);
  } catch {
    /* storage blocked */
  }
  clearTeacherBarPlaceholder();
}

export function clearTeacherBarPlaceholder(): void {
  try {
    document.documentElement.classList.remove(TEACHER_BAR_CLASS);
  } catch {
    /* no document */
  }
}
