import type { ReactNode } from 'react';
import { EduSkyScope } from '@/components/education/EduSkyScope';
import { TeacherEducationShell } from '@/components/teacher/TeacherEducationShell';
import { EDU_SKY_VIEWPORT } from '@/lib/education/eduSkyViewport';

export const viewport = EDU_SKY_VIEWPORT;

/** Wraps /[locale]/education/* in the light sky theme and the same presence ping as /teacher. */
export default function EducationLayout({ children }: { children: ReactNode }) {
  return (
    <EduSkyScope>
      <TeacherEducationShell>{children}</TeacherEducationShell>
    </EduSkyScope>
  );
}
