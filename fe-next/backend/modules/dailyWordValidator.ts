/**
 * Daily Word Validator Runner
 *
 * Wires the pure {@link validateUpcomingWords} orchestrator to real services
 * (Supabase + the daily-word judge) and runs it over the upcoming puzzle window.
 * Registered as the nightly `validate-upcoming-daily-words` cron job; also
 * callable on demand (admin trigger / immediate backfill).
 *
 * Loud on failure (Telegram + log) — an unvalidated word silently shipping is
 * the exact failure mode this whole feature exists to prevent.
 *
 * @module backend/modules/dailyWordValidator
 */

import { createServiceClient } from '@/lib/ai-service/client';
import { gameAIService } from '@/lib/ai-service';
import { getWordsFromWordBank } from '@/lib/dailyChallenge/wordBankService';
import { validateUpcomingWords, type ValidateDeps, type ValidateSummary } from '@/lib/dailyChallenge/validateUpcomingWords';
import { meaningForLanguage } from '@/lib/dailyChallenge/wordMeaningPolicy';
import { fetchWiktionaryMeaning } from '@/lib/dictionary/wiktionaryMeaning';
import { sendTelegramMessage, isTelegramConfigured, escapeTelegramMarkdownV2 } from '@/lib/telegram';
import logger from '@/backend/utils/logger';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Language } from '@/types';

const VALIDATOR_LANGUAGES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
const WINDOW_DAYS = 8; // today + next 7

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Final meaning to persist: a native Wiktionary gloss wins (authoritative, and it
 * BYPASSES the Hebrew suppression since dictionary Hebrew is good — unlike the LLM);
 * otherwise fall back to the LLM meaning under the existing per-language policy.
 */
async function resolveMeaning(word: string, language: string, llmMeaning: string): Promise<string | null> {
  const dict = await fetchWiktionaryMeaning(word, language); // cleaned; null on miss/error
  if (dict) return dict;
  return meaningForLanguage(language, llmMeaning);
}

function upcomingDates(from: Date, days: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setUTCDate(d.getUTCDate() + i);
    out.push(isoDate(d));
  }
  return out;
}

function buildDeps(supabase: SupabaseClient): ValidateDeps {
  return {
    loadRow: async (language, date) => {
      const { data } = await supabase
        .from('daily_target_words')
        .select('target_word, override_word, override_by, meaning, validated_at, updated_at')
        .eq('language', language)
        .eq('puzzle_date', date)
        .maybeSingle();
      if (!data) return null;
      return {
        targetWord: data.target_word,
        overrideWord: data.override_word,
        overrideBy: data.override_by,
        meaning: data.meaning,
        validatedAt: data.validated_at,
        updatedAt: data.updated_at,
      };
    },

    judge: (word, language) => gameAIService.judgeDailyWord(word, language),

    getCandidates: async (language, count, exclude) => {
      const entries = await getWordsFromWordBank(supabase, language as Language, count, exclude);
      return entries.map((e) => e.word);
    },

    blockBankWord: async (language, wordUpper) => {
      // case-insensitive exact match; no-op if the served word wasn't bank-sourced
      await supabase
        .from('daily_challenge_word_bank')
        .update({ status: 'blocked', blocked_at: new Date().toISOString(), blocked_reason: 'auto: failed daily-word quality judge' })
        .eq('language', language)
        .ilike('word', wordUpper);
    },

    saveMeaning: async (language, date, word, meaning) => {
      const now = new Date().toISOString(); // same stamp so updated_at <= validated_at → idempotent next run
      await supabase
        .from('daily_target_words')
        .update({ meaning: await resolveMeaning(word, language, meaning), validated_at: now, updated_at: now })
        .eq('language', language)
        .eq('puzzle_date', date);
    },

    saveReplacement: async (language, date, wordUpper, meaning) => {
      const now = new Date().toISOString();
      await supabase
        .from('daily_target_words')
        .update({
          override_word: wordUpper,
          override_by: null, // distinguishes validator writes from human admin overrides
          override_at: now,
          word_source: 'validator',
          ai_reason: 'Auto-replaced by daily-word quality validator',
          meaning: await resolveMeaning(wordUpper, language, meaning),
          validated_at: now,
          grid: null, // force serve-time grid regeneration for the new word
          grid_generated_at: null,
          updated_at: now,
        })
        .eq('language', language)
        .eq('puzzle_date', date);
    },

    log: (msg) => logger.info('DAILY_WORD_VALIDATOR', msg),
  };
}

export interface RunOptions {
  languages?: readonly string[];
  dates?: readonly string[];
  from?: Date;
}

export async function runUpcomingWordValidation(options: RunOptions = {}): Promise<ValidateSummary | null> {
  const supabase = createServiceClient();
  if (!supabase) {
    logger.error('DAILY_WORD_VALIDATOR', 'No Supabase service client — skipping');
    return null;
  }

  const from = options.from ?? new Date();
  const languages = options.languages ?? VALIDATOR_LANGUAGES;
  const dates = options.dates ?? upcomingDates(from, WINDOW_DAYS);

  // Quality-gate every upcoming served word + backfill meanings.
  const summary = await validateUpcomingWords(buildDeps(supabase), { languages, dates, today: isoDate(from) });

  logger.info('DAILY_WORD_VALIDATOR', 'Run complete', summary);

  const allFailures = summary.failures;
  if (allFailures.length > 0 && isTelegramConfigured()) {
    const lines = allFailures.slice(0, 20).join('\n');
    // Escape the whole plain-text body — failure strings contain quotes/parens/
    // dashes/slashes that 400 a raw MarkdownV2 send, silently swallowing the alert.
    const msg =
      `⚠️ Daily-word validator: ${allFailures.length} issue(s) ` +
      `(checked ${summary.checked}, replaced ${summary.replaced}, meanings ${summary.meaningsFilled}).\n${lines}`;
    await sendTelegramMessage(escapeTelegramMarkdownV2(msg)).catch((e) =>
      logger.error('DAILY_WORD_VALIDATOR', 'Telegram alert failed', e),
    );
  }

  return summary;
}
