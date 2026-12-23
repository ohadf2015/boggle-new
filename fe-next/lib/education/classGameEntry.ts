import { readPreviousInAppPath } from '@/hooks/useMpExit';
import { recordInAppPath } from '@/lib/navigation/previousInAppPath';

const STUDENT_PAGE = /^\/[a-z]{2}\/(?:join|student|education\/live)(?:\/|$)/;
/** A language switch names this screen as the page before it. */
const THIS_PAGE = /^\/[a-z]{2}\/education\/classroom-game\/?$/;
const ENTRY_KEY = 'class_game_entry';
const TEACHER_PARAMS = ['flow', 'lessonId', 'cefr', 'pack'];

export interface ClassGameEntry {
  lead: 'teacher' | 'code';
  /** Path of the page they came from, no query; null when they opened this one directly. */
  fromPage: string | null;
}

export function classGameEntry(previousPath: string | null, search: string): ClassGameEntry {
  const params = new URLSearchParams(search);
  const previousPage = previousPath?.split(/[?#]/)[0] || null;
  const studentPage = previousPage?.match(STUDENT_PAGE)?.[0].replace(/\/$/, '');
  // A join page has the class code in its path, so only its section is kept.
  const fromPage = studentPage ?? (previousPage && !THIS_PAGE.test(previousPage) ? previousPage : null);
  const fromStartButton = !!fromPage && !STUDENT_PAGE.test(fromPage) && !params.has('join');
  return { lead: fromStartButton || TEACHER_PARAMS.some((p) => params.has(p)) ? 'teacher' : 'code', fromPage };
}

export function readClassGameEntry(): ClassGameEntry {
  const { pathname, search } = window.location;
  // NavigationProvider records this route in an effect, after the first render that needs the answer.
  recordInAppPath(`${pathname}${search}`);
  const previousPath = readPreviousInAppPath();
  const entry = classGameEntry(previousPath, search);
  try {
    const kept = sessionStorage.getItem(ENTRY_KEY);
    if (kept && previousPath && THIS_PAGE.test(previousPath.split(/[?#]/)[0])) return JSON.parse(kept) as ClassGameEntry;
    sessionStorage.setItem(ENTRY_KEY, JSON.stringify(entry));
  } catch { /* storage blocked */ }
  return entry;
}
