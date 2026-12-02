import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isAdminSession } from '@/lib/auth/isAdminSession';
import { generatePageMetadata } from '@/lib/seo/generatePageMetadata';
import WordQuestPageClient from './PageClient';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata({ seoKey: 'education', path: '/student/quest', locale, noIndex: true });
}

export const dynamic = 'force-dynamic';

// New game modes ship as an admin-only beta.
export default async function WordQuestPage() {
  if (!(await isAdminSession())) notFound();
  return <WordQuestPageClient />;
}
