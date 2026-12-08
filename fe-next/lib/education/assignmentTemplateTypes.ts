import type { Language, VocabularyWord } from '@/lib/supabase/education/types';

export const GRADE_BANDS = ['k-2', '3-5', '6-8'] as const;
export type GradeBand = (typeof GRADE_BANDS)[number];

export const SUBJECTS = ['english', 'language', 'science', 'geography'] as const;
export type AssignmentSubject = (typeof SUBJECTS)[number];

export interface AssignmentTemplate {
  id: string;
  language: Language;
  gradeBand: GradeBand;
  subject: AssignmentSubject;
  nameKey: string;
  descriptionKey: string;
  words: VocabularyWord[];
}
