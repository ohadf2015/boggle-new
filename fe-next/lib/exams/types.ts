/** Exam trainer: shared shapes. Nothing here imports server code. */

export const QUESTION_TYPES = ['sc', 'rs', 'rc'] as const;
/** sc = sentence completion, rs = restatement, rc = reading comprehension. */
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const SKILLS = {
  sc: ['vocab', 'connector', 'collocation'],
  rs: ['cause', 'concession', 'comparison', 'condition', 'negation', 'quantity', 'time', 'certainty'],
  rc: ['main_idea', 'detail', 'inference', 'vocab_in_context', 'reference', 'purpose'],
} as const satisfies Record<QuestionType, readonly string[]>;
export type Skill = (typeof SKILLS)[QuestionType][number];

export type Level = 1 | 2 | 3 | 4 | 5;
/** exam = scored adaptive exams, fixed = the one fixed test, practice = open practice, sample = public demo set. */
export type Pool = 'exam' | 'fixed' | 'practice' | 'sample';

/** How a question sits in storage: the right option is always first. */
export interface RawQuestion {
  id: string;
  sk: string;
  q: string;
  o: string[];
  he: string;
  w?: string;
}
export type RawEntry =
  | (RawQuestion & { t: 'sc' | 'rs'; pool: Pool; lv: Level })
  | { id: string; t: 'rc'; pool: Pool; lv: Level; title: string; text: string; qs: RawQuestion[] };

export interface Item {
  id: string;
  type: QuestionType;
  pool: Pool;
  level: Level;
  skill: Skill;
  stem: string;
  /** options[0] is the key. Never send this object to a browser. */
  options: string[];
  explanation: string;
  target?: string;
  passageId?: string;
  /** Item parameters: difficulty, how unsure we are of it, discrimination. */
  b: number;
  bSd: number;
  a: number;
}

export interface Passage {
  id: string;
  pool: Pool;
  level: Level;
  title: string;
  text: string;
  itemIds: string[];
}

export interface Bank {
  items: Map<string, Item>;
  passages: Map<string, Passage>;
  /** 'sample' = the small public demo set, because the real bank is not loaded. */
  source: 'full' | 'sample';
}

/** What a browser gets before it answers. */
export interface PublicItem {
  id: string;
  type: QuestionType;
  stem: string;
  options: string[];
}
export interface PublicPassage {
  id: string;
  title: string;
  text: string;
}
export interface ReviewedItem extends PublicItem {
  chosen: number | null;
  correctIndex: number;
  explanation: string;
  skill: Skill;
}

export interface ScoredAnswer {
  item: Pick<Item, 'id' | 'a' | 'b' | 'bSd' | 'passageId'>;
  correct: boolean;
}

export interface Prediction {
  modelVersion: string;
  point: number;
  low: number;
  high: number;
  theta: number;
  thetaSd: number;
  /** The plain version: percent correct on the fixed test, put on the exam's scale. Null on an adaptive exam. */
  baseline: number | null;
}
