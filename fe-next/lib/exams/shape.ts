/** The exam's shape, apart from the code that picks questions, so the browser can show it. */
import type { QuestionType } from './types';

export interface SectionPlan {
  type: QuestionType;
  count: number;
  seconds: number;
}

export const EXAM_SECTIONS: readonly SectionPlan[] = [
  { type: 'sc', count: 4, seconds: 240 },
  { type: 'sc', count: 4, seconds: 240 },
  { type: 'rc', count: 5, seconds: 900 },
  { type: 'rs', count: 3, seconds: 360 },
  { type: 'rs', count: 3, seconds: 360 },
  { type: 'sc', count: 4, seconds: 240 },
];
export const EXAM_QUESTIONS = EXAM_SECTIONS.reduce((n, s) => n + s.count, 0);
export const EXAM_MINUTES = EXAM_SECTIONS.reduce((n, s) => n + s.seconds, 0) / 60;
