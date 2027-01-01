'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { errorKey, examApi } from './api';

/** How much the trainer is used. A failed lookup shows the error, never a zero. */
export function ExamUsage() {
  const { t } = useLanguage();
  const [usage, setUsage] = useState<{ exams: number; people: number } | null>(null);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => {
    let live = true;
    examApi.usage().then((u) => { if (live) setUsage(u); }, (e) => { if (live) setError(e); });
    return () => { live = false; };
  }, []);
  if (error !== null) return <p role="alert" className="text-sm font-bold">{t(errorKey(error))}</p>;
  return usage ? <p className="text-sm font-bold">{t('examTrainer.usage', usage)}</p> : null;
}
