/**
 * Community Word Manager Types
 */

export interface VoteParams {
  word: string;
  language: string;
  userId: string | null;
  guestId: string | null;
  gameCode: string;
  voteType: 'like' | 'dislike';
  submitter: string;
  isBotWord?: boolean;
}

export interface VoteResult {
  success: boolean;
  isNowValid: boolean;
  error: string | null;
}

export interface NonDictionaryWord {
  word: string;
  submittedBy: string;
  submitterAvatar: string | null;
  isBot: boolean;
}

export interface WordForPlayer {
  word: string;
  submittedBy: string;
  submitterAvatar: string | null;
  isBot: boolean;
  voteInfo: {
    netScore: number;
    totalVotes: number;
    votesNeeded: number;
    isValidForScoring: boolean;
  };
}

export interface PendingWordData {
  likes: number;
  dislikes: number;
  netScore: number;
  aiApproved: boolean;
  lastVoted: number;
}

export interface WordPriorityData extends PendingWordData {
  isBot?: boolean;
}

export interface WordDetail {
  word: string;
  autoValidated?: boolean;
  onBoard?: boolean;
  isBot?: boolean;
}

export interface Game {
  language?: string;
  playerWordDetails?: Record<string, WordDetail[]>;
  users?: Record<string, { avatar?: string }>;
}

export type LanguageCode = 'en' | 'he' | 'sv' | 'ja' | 'es';
