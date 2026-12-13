import type { TeacherBlogPost } from '../types';
import { post as englishVocabularyGamesGrades23 } from './english-vocabulary-games-grades-2-3';
import { post as runWordGameOnTheProjector } from './run-word-game-on-the-projector';
import { post as wordGamesThirdGrade } from './word-games-third-grade';

/** Newest first. Drafts are listed here too; the blog filters on status. */
export const TEACHER_BLOG_POSTS: readonly TeacherBlogPost[] = [
  wordGamesThirdGrade,
  runWordGameOnTheProjector,
  englishVocabularyGamesGrades23,
];
