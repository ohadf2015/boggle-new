import type { ReactNode } from 'react';
import { ClassLiveGameBanner } from '@/components/student/ClassLiveGameBanner';

/**
 * A student practising their class's homework still hears when the teacher
 * opens the class game. Dec 17: of 23 class code joiners who arrived before any
 * game was open, 10 went into a lesson and in 8 cases the teacher opened a game
 * within 3 hours that they never reached. Mounted here, not in the page, so the
 * lesson loop itself stays free of the class socket.
 */
export default function LessonPracticeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ClassLiveGameBanner surface="lesson" />
    </>
  );
}
