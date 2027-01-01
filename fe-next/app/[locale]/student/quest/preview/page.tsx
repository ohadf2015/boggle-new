import { notFound } from 'next/navigation';
import { APP_SCREEN_ROBOTS } from '@/lib/seo/appScreens';
import { isAdminSession } from '@/lib/auth/isAdminSession';
import QuestPreviewClient from './PreviewClient';

// A loading boundary above this page answers 200 before the redirect or 404 runs.
export const metadata = { robots: APP_SCREEN_ROBOTS };

export const dynamic = 'force-dynamic';

// Fixture view, nothing saved: on prod it is the admin's way in without a class or lesson (QA accounts are never created on prod).
export default async function QuestPreviewPage() {
  if (process.env.NODE_ENV === 'production' && !(await isAdminSession())) notFound();
  return <QuestPreviewClient />;
}
