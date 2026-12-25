import posthog from '@/lib/analytics/lazyPosthog';

const STUDENT = /^\/(student|join|report|education\/(live|classroom-game|classroom-addon|duels|classic-unplugged|unplugged-reteach|class-gap|class-win|miss-gap[^/]*))(\/|$)/;

/** Screens a student or parent uses. A class game in the multiplayer room carries `classroom=true`. */
export function isStudentScreen(pathname: string, search = ''): boolean {
  const path = pathname.replace(/^\/(en|he|sv|ja|es|ru)(?=\/|$)/, '');
  return STUDENT.test(path) || (/^\/multiplayer(\/|$)/.test(path) && new URLSearchParams(search).get('classroom') === 'true');
}

/** Growth Radar's recorder ends when it sees this class. It stays until the next page load. */
const OFF = 'gr-no-record';

export const recordingStopped = (): boolean => document.documentElement.classList.contains(OFF);

export function stopRecording(): void {
  if (recordingStopped()) return;
  document.documentElement.classList.add(OFF);
  posthog.set_config({ disable_session_recording: true });
}
