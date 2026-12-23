import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { isAdminSession } from '@/lib/auth/isAdminSession';
import { isV2Open } from '@/lib/v2/open';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Open to everybody unless V2_CLOSED=1; then it is a page that does not exist
 * for all but admins. The live connection checks again (backend/v2/access.ts).
 */
export default async function V2Layout({ children }: { children: ReactNode }) {
  if (!isV2Open() && !(await isAdminSession())) notFound();
  return children;
}
