/** How long a refused join stays on the teacher's lobby. Older tries stay on HQ for the 48h set. */
export const LATE_JOIN_NOTICE_MS = 10 * 60 * 1000;

export function endedCodeTriesAtKey(classroomId: string): string {
  return `classroom_ended_code_tries_at:${classroomId}`;
}
