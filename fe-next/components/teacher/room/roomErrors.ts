import type { RoomError } from '@/lib/education/teacherRoom/types';

/** Translation key for an API error; every RoomError has one under teacherRoom.errors. */
export function roomErrorKey(error: RoomError): string {
  return `teacherRoom.errors.${error}`;
}
