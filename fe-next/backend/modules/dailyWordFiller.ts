/**
 * Keeps the next month of daily Word Hunt answers filled with words from the hand-picked pool.
 *
 * Runs hourly so a row that something else wrote (the old selector still runs from pg_cron) is
 * corrected long before its day. Days that already hold a pool word are left alone.
 */
import { createServiceClient } from '@/lib/ai-service/client';
import { addDays, NO_REPEAT_DAYS, planDailyWords, type StoredDailyWord } from '@/lib/dailyChallenge/planDailyWords';
import { fetchWiktionaryMeaning } from '@/lib/dictionary/wiktionaryMeaning';
import { DAILY_WORD_LANGUAGES, type DailyWordLanguage } from '@/utils/dailyChallenge/dailyWordPool';
import { getPuzzleNumber } from '@/utils/dailyChallenge/dateUtils';
import logger from '@/backend/utils/logger';
import type { SupabaseClient } from '@supabase/supabase-js';

export const DAILY_WORD_FILL_CRON = '20 * * * *';
export const DAILY_WORD_FILL_JOB = 'fill-daily-words';
export const FILL_DAYS = 30;

export interface FillSummary {
  filled: number;
  failures: string[];
}

async function loadStored(
  supabase: SupabaseClient,
  language: DailyWordLanguage,
  today: string,
): Promise<StoredDailyWord[]> {
  const { data, error } = await supabase
    .from('daily_target_words')
    .select('puzzle_date, target_word, override_word, override_by')
    .eq('language', language)
    .gte('puzzle_date', addDays(today, -NO_REPEAT_DAYS))
    .lte('puzzle_date', addDays(today, FILL_DAYS + NO_REPEAT_DAYS));
  // An unread table must not look like an empty one, or every day would be overwritten.
  if (error || !data) throw new Error(error?.message ?? 'no data');
  return data.map((r) => ({
    date: r.puzzle_date as string,
    word: (r.override_word || r.target_word) as string,
    chosenByHuman: r.override_by != null,
  }));
}

async function saveWord(
  supabase: SupabaseClient,
  language: DailyWordLanguage,
  date: string,
  word: string,
): Promise<void> {
  const meaning = await fetchWiktionaryMeaning(word, language);
  const now = new Date().toISOString();
  const { error } = await supabase.from('daily_target_words').upsert(
    {
      puzzle_date: date,
      language,
      puzzle_number: getPuzzleNumber(date),
      target_word: word,
      override_word: word,
      override_by: null,
      override_at: now,
      ai_selected: false,
      ai_reason: 'Hand-picked daily word pool',
      word_source: 'validator', // closest value the column's CHECK allows
      source_article_url: null,
      meaning,
      validated_at: now,
      grid: null, // the board is rebuilt around the new word
      grid_generated_at: null,
      updated_at: now,
    },
    { onConflict: 'puzzle_date,language' },
  );
  if (error) throw new Error(error.message);
}

export async function runDailyWordFill(now = new Date()): Promise<FillSummary | null> {
  const supabase = createServiceClient();
  if (!supabase) {
    logger.error('DAILY_WORDS', 'No Supabase service client, skipping');
    return null;
  }

  const today = now.toISOString().slice(0, 10);
  const summary: FillSummary = { filled: 0, failures: [] };
  for (const language of DAILY_WORD_LANGUAGES) {
    try {
      const stored = await loadStored(supabase, language, today);
      for (const { date, word } of planDailyWords({ language, today, days: FILL_DAYS, stored })) {
        await saveWord(supabase, language, date, word);
        summary.filled++;
      }
    } catch (error) {
      summary.failures.push(`${language}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (summary.failures.length > 0) logger.error('DAILY_WORDS', 'Some languages were not filled', summary);
  else logger.info('DAILY_WORDS', 'Daily words filled', summary);
  return summary;
}
