'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Crown, Loader2, Sparkles, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { pluralKeyOf } from '@/lib/i18n/pluralKey';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { reportProCtaClick } from '@/lib/education/reportProCtaClick';
import { beaconTeacherProUpgradeShown } from '@/lib/education/teacherProUpgradeBeacon';
import { GRADE_BANDS, isGradeBand, type GradeBand, type WordEntry } from '@/lib/education/library';
import { AI_LIST_TEXT_MAX, AI_LIST_TOPIC_MAX, type AiListEntry } from '@/lib/education/aiWordList';
import type { Language } from '@/lib/supabase/education/types';
import { TEACHER_PRO_CHECKOUT_PATH } from '@/components/education/TeacherProCheckoutCta';

const ENDPOINT = '/api/education/word-list/generate';
const PLACEMENT = 'ai_list_limit';
const COUNTS = [10, 15, 20, 25, 30] as const;
const FIELD =
  'block w-full rounded-neo border-[3px] border-edu-line bg-edu-surface px-3 py-2 font-neo-body text-sm font-bold text-edu-ink placeholder:text-edu-ink/50 focus:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cyan';
const LABEL = 'mb-1 block font-neo-display text-xs font-black uppercase text-edu-ink';
const CHIP =
  'inline-flex min-h-10 items-center gap-1.5 rounded-neo border-2 border-edu-line bg-edu-surface px-3 font-neo-display text-xs font-bold uppercase text-edu-ink shadow-hard-sm transition hover:-translate-y-0.5 hover:shadow-hard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-cyan';

type Meter = { unlimited: boolean; used: number; limit: number };
type Status = 'idle' | 'loading' | 'error' | 'empty';

interface AiListGeneratorProps {
  language: Language;
  gradeBand: GradeBand | null;
  onEntries: (entries: WordEntry[]) => void;
}

/** "Make a list with AI": topic or pasted text in, dictionary-checked words out, reviewed as chips before adding. */
export default function AiListGenerator({ language, gradeBand, onEntries }: AiListGeneratorProps) {
  const { t, language: locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<'topic' | 'text'>('topic');
  const [topic, setTopic] = useState('');
  const [text, setText] = useState('');
  const [grade, setGrade] = useState<GradeBand | null>(gradeBand);
  const [count, setCount] = useState<number>(15);
  const [meter, setMeter] = useState<Meter | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [words, setWords] = useState<AiListEntry[]>([]);
  const [generated, setGenerated] = useState(0);
  const [dropped, setDropped] = useState(0);
  const limitTracked = useRef(false);

  const atLimit = !!meter && !meter.unlimited && meter.used >= meter.limit;
  const input = source === 'topic' ? topic.trim() : text.trim();

  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetch(ENDPOINT)
      .then((res) => (res.ok ? res.json() : null))
      .then((body: Meter | null) => {
        if (alive && body && typeof body.used === 'number' && typeof body.limit === 'number') setMeter((prev) => prev ?? body);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    if (!atLimit || limitTracked.current) return;
    limitTracked.current = true;
    trackGrowthEvent('ai_list_limit_shown', { language, surface: 'list_editor', used: meter?.used, limit: meter?.limit });
    beaconTeacherProUpgradeShown({ placement: PLACEMENT, reason: 'free_tier_limit', count: meter?.used, limit: meter?.limit, locale });
  }, [atLimit, language, meter, locale]);

  const generate = async () => {
    if (!input || status === 'loading') return;
    trackGrowthEvent('ai_list_generate_clicked', { source, language, surface: 'list_editor' });
    setStatus('loading');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [source]: input, language, ...(grade ? { grade } : {}), count }),
      });
      const body = await res.json().catch(() => null);
      if (res.status === 402 && body?.code === 'ai_list_allowance') {
        setMeter({ unlimited: false, used: body.used, limit: body.limit });
        setStatus('idle');
        return;
      }
      if (!res.ok || !Array.isArray(body?.words)) throw new Error(`ai list ${res.status}`);
      setWords(body.words);
      setGenerated(body.words.length);
      setDropped(typeof body.dropped === 'number' ? body.dropped : 0);
      if (typeof body.allowance?.used === 'number' && typeof body.allowance?.limit === 'number') setMeter(body.allowance);
      setStatus(body.words.length ? 'idle' : 'empty');
    } catch {
      setStatus('error');
    }
  };

  const add = () => {
    onEntries(words.map(({ word, definition }) => (definition ? { word, definition } : { word })));
    trackGrowthEvent('ai_list_generated', { count: generated, kept: words.length, language, surface: 'list_editor' });
    setWords([]);
    setGenerated(0);
    setDropped(0);
  };

  if (!open) {
    return (
      <button type="button" data-testid="ai-list-open" onClick={() => setOpen(true)} className={CHIP}>
        <Sparkles className="size-4 shrink-0 text-edu-pink-ink" aria-hidden="true" />
        {t('eduLibrary.editor.ai.open')}
      </button>
    );
  }

  return (
    <section data-testid="ai-list-panel" aria-labelledby="ai-list-heading" className="space-y-3 rounded-neo-lg border-[3px] border-edu-line bg-edu-surface p-3 shadow-hard-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 id="ai-list-heading" className="flex items-center gap-2 font-neo-display text-base font-black text-edu-ink">
          <Sparkles className="size-4 text-edu-pink-ink" aria-hidden="true" />
          {t('eduLibrary.editor.ai.title')}
        </h3>
        <button type="button" onClick={() => setOpen(false)} aria-label={t('eduLibrary.editor.ai.close')} className="grid size-10 place-items-center rounded-neo text-edu-ink hover:bg-edu-ink/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-cyan">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {meter && !meter.unlimited && !atLimit ? (
        <p data-testid="ai-list-meter" className="text-xs font-bold text-edu-ink/75">
          {t('eduLibrary.editor.ai.meter', { used: meter.used, limit: meter.limit })}
        </p>
      ) : null}

      {atLimit ? (
        <div data-testid="ai-list-limit" className="space-y-2">
          <p className="font-neo-body text-sm font-bold text-edu-ink">{t('eduLibrary.editor.ai.limitReached', { limit: meter!.limit })}</p>
          <Link
            data-testid="ai-list-limit-cta"
            href={`/${locale}${TEACHER_PRO_CHECKOUT_PATH}?source=${PLACEMENT}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackGrowthEvent('landing_cta_clicked', { cta: PLACEMENT });
              reportProCtaClick({ placement: PLACEMENT, locale: locale, cta: 'teacher_pro_trial' });
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-neo border-2 border-edu-line px-3 font-neo-display text-sm font-bold text-edu-ink hover:bg-edu-ink/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-cyan"
          >
            <Crown className="size-4 text-edu-pink-ink" aria-hidden="true" />
            {t('eduLibrary.editor.ai.limitCta')}
          </Link>
        </div>
      ) : (
        <>
          <div role="group" aria-label={t('eduLibrary.editor.ai.sourceLabel')} className="flex w-fit overflow-hidden rounded-neo border-[3px] border-edu-line">
            {(['topic', 'text'] as const).map((s) => (
              <button
                key={s}
                type="button"
                data-testid={`ai-list-source-${s}`}
                aria-pressed={source === s}
                onClick={() => setSource(s)}
                className={cn('min-h-10 px-3 text-xs font-black', source === s ? 'bg-neo-cream text-neo-black' : 'bg-edu-surface text-edu-ink')}
              >
                {t(`eduLibrary.editor.ai.source.${s}`)}
              </button>
            ))}
          </div>

          {source === 'topic' ? (
            <label className="block">
              <span className={LABEL}>{t('eduLibrary.editor.ai.topicLabel')}</span>
              <input data-testid="ai-list-topic" value={topic} maxLength={AI_LIST_TOPIC_MAX} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return;
                  e.preventDefault();
                  void generate();
                }} placeholder={t('eduLibrary.editor.ai.topicPlaceholder')} className={FIELD} />
            </label>
          ) : (
            <label className="block">
              <span className={LABEL}>{t('eduLibrary.editor.ai.textLabel')}</span>
              <textarea data-testid="ai-list-text" value={text} rows={4} maxLength={AI_LIST_TEXT_MAX} onChange={(e) => setText(e.target.value)} placeholder={t('eduLibrary.editor.ai.textPlaceholder')} className={cn(FIELD, 'resize-y')} />
            </label>
          )}

          <div className="flex flex-wrap items-end gap-2">
            <label>
              <span className={LABEL}>{t('eduLibrary.meta.grade')}</span>
              <select data-testid="ai-list-grade" value={grade ?? ''} onChange={(e) => setGrade(isGradeBand(e.target.value) ? e.target.value : null)} className={FIELD}>
                <option value="">{t('eduLibrary.grade.any')}</option>
                {GRADE_BANDS.map((g) => (
                  <option key={g} value={g}>{t(`eduLibrary.grade.${g}`)}</option>
                ))}
              </select>
            </label>
            <label>
              <span className={LABEL}>{t('eduLibrary.editor.ai.countLabel')}</span>
              <select data-testid="ai-list-count" value={count} onChange={(e) => setCount(Number(e.target.value))} className={FIELD}>
                {COUNTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              data-testid="ai-list-generate"
              disabled={!input || status === 'loading'}
              onClick={() => void generate()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-neo border-[3px] border-neo-black bg-neo-cyan px-4 font-neo-display text-sm font-black text-neo-black shadow-hard-sm active:translate-y-0.5 active:shadow-none disabled:opacity-50"
            >
              {status === 'loading' ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
              {t(status === 'loading' ? 'eduLibrary.editor.ai.generating' : 'eduLibrary.editor.ai.generate')}
            </button>
          </div>
        </>
      )}

      <p aria-live="polite" className="min-h-0 text-xs font-bold">
        {status === 'error' && <span data-testid="ai-list-error" className="text-edu-pink-ink">{t('eduLibrary.editor.ai.error')}</span>}
        {status === 'empty' && <span data-testid="ai-list-empty" className="text-edu-ink">{t('eduLibrary.editor.ai.empty')}</span>}
      </p>

      {words.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-edu-ink/75">
            {t(pluralKeyOf('eduLibrary.editor.ai.results', words.length, locale), { count: words.length })}
            {dropped > 0 && (
              <span data-testid="ai-list-dropped" className="ms-2">
                {t(pluralKeyOf('eduLibrary.editor.ai.dropped', dropped, locale), { count: dropped })}
              </span>
            )}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {words.map((w) => (
              <li key={w.word} data-testid="ai-list-chip" title={w.definition} className="inline-flex items-center gap-1 rounded-neo border-2 border-edu-line bg-neo-cream ps-2.5 font-neo-body text-sm font-bold text-neo-black">
                {w.word}
                <button
                  type="button"
                  aria-label={t('eduLibrary.editor.ai.remove', { word: w.word })}
                  onClick={() => setWords((prev) => prev.filter((x) => x.word !== w.word))}
                  className="grid size-8 place-items-center rounded-neo hover:bg-neo-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-cyan"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" data-testid="ai-list-add" onClick={add} className="inline-flex min-h-11 items-center gap-1.5 rounded-neo border-[3px] border-neo-black bg-neo-lime px-4 font-neo-display text-sm font-black text-neo-black shadow-hard-sm active:translate-y-0.5 active:shadow-none">
            {t(pluralKeyOf('eduLibrary.editor.ai.add', words.length, locale), { count: words.length })}
          </button>
        </div>
      )}
    </section>
  );
}
