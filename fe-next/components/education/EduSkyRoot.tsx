'use client';

import { useLayoutEffect } from 'react';
import { holdEduSkyRoot } from '@/lib/education/eduSkyRoot';

/** Keeps the whole document in the classroom theme while mounted. Render it inside every element marked sky. */
export function EduSkyRoot(): null {
  useLayoutEffect(holdEduSkyRoot, []);
  return null;
}
