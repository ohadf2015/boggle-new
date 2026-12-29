import type { ReactNode } from 'react';
import { EDU_SKY_ROOT_SCRIPT } from '@/lib/education/eduSkyRoot';
import { EduSkyRoot } from './EduSkyRoot';

/** Marks a classroom route root; app/edu-sky.css flips the edu-* tokens while it is mounted. */
export function EduSkyScope({ children }: { children: ReactNode }) {
  return (
    <div data-edu-theme="sky" className="contents">
      <script dangerouslySetInnerHTML={{ __html: EDU_SKY_ROOT_SCRIPT }} />
      <EduSkyRoot />
      {children}
    </div>
  );
}
