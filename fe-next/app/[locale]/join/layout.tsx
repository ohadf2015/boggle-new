import type { ReactNode } from 'react';
import { EduSkyScope } from '@/components/education/EduSkyScope';
import { EDU_SKY_VIEWPORT } from '@/lib/education/eduSkyViewport';
import { JoinCodeCaptureScript } from '@/components/education/join/JoinCodeCaptureScript';

export const viewport = EDU_SKY_VIEWPORT;

export default function EduSkyLayout({ children }: { children: ReactNode }) {
  // Before children: the listener must exist before the code field can be typed into.
  return (
    <EduSkyScope>
      <JoinCodeCaptureScript />
      {children}
    </EduSkyScope>
  );
}
