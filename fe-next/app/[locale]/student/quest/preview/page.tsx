import { notFound } from 'next/navigation';
import QuestPreviewClient from './PreviewClient';

export const dynamic = 'force-dynamic';

// Dev-only fixture view: a real quest needs a signed-in student with lesson words, and QA accounts are never created on prod.
export default function QuestPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <QuestPreviewClient />;
}
