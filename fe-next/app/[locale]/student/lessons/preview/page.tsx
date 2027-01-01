import { notFound } from 'next/navigation';
import { APP_SCREEN_ROBOTS } from '@/lib/seo/appScreens';
import LessonsPreviewClient from './PreviewClient';

// A loading boundary above this page answers 200 before the redirect or 404 runs.
export const metadata = { robots: APP_SCREEN_ROBOTS };

export const dynamic = 'force-dynamic';

// Dev-only fixture view: the real page needs a signed-in student, and QA accounts are never created on prod.
export default function LessonsPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <LessonsPreviewClient />;
}
