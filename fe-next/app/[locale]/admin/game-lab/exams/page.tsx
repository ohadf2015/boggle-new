import { ExamTrainer } from '@/components/exams/ExamTrainer';

// Admin-only through app/[locale]/admin/layout.tsx; the API checks again.
export default function ExamTrainerPage() {
  return <ExamTrainer />;
}
