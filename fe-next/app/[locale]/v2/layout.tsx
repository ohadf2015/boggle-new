import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { isAdminSession } from '@/lib/auth/isAdminSession';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * LexiClash v2 is for admins only while it is being tested. For everybody else,
 * search engines included, this address is a page that does not exist. The live
 * connection checks again by itself (backend/v2/access.ts).
 */
export default async function V2Layout({ children }: { children: ReactNode }) {
  if (!(await isAdminSession())) notFound();
  return children;
}
