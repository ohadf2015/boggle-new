'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronLeft, ChevronRight, Plus, Search, TriangleAlert } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import {
  activeLanguageOf,
  boardLanguageOf,
  sortLessonsForClass,
  toggleLessonInOneLanguage,
} from '@/lib/education/lessonPickerModel';
import { LessonPickerOption, type PickerLesson } from './LessonPickerOption';
import { nativeLanguageName } from './nativeLanguageName';
import { LanguagePicker } from './LanguagePicker';

const SEARCH_THRESHOLD = 6;
/** Compact cards per page: 2 columns x 3 rows is the most that fits a dialog on a phone with no inner scroll. */
const COMPACT_PAGE_SIZE = 6;

export interface LessonPickerProps {
  lessons: PickerLesson[];
  mode: 'single' | 'multi';
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  /** Lists in the class's default language sort first. */
  classLanguage?: string | null;
  /** Display labels by id (e.g. same-named lists suffixed with their class). */
  labels?: ReadonlyMap<string, string>;
  /** Where "Create a word list" goes when the teacher has none. */
  createHref?: string;
  /** Single mode: id of the visible heading that names the radio group. */
  labelledBy?: string;
  /** For dialogs that must not scroll: dense one-line cards and a pager instead of a long list. */
  compact?: boolean;
  className?: string;
}

export function LessonPicker({
  lessons,
  mode,
  selectedIds,
  onChange,
  classLanguage,
  labels,
  createHref,
  labelledBy,
  compact = false,
  className,
}: LessonPickerProps) {
  const { t } = useLanguage();
  const radioName = useId();
  const headingId = `${radioName}-heading`;
  const [query, setQuery] = useState('');
  const [switchedTo, setSwitchedTo] = useState<string | null>(null);
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const labelOf = (l: PickerLesson) => labels?.get(l.id) ?? l.name;

  const sorted = useMemo(() => sortLessonsForClass(lessons, classLanguage), [lessons, classLanguage]);
  const presentLanguages = useMemo(
    () => [...new Set(sorted.map((l) => l.language).filter((code): code is string => !!code))],
    [sorted]
  );
  const filterLanguage = presentLanguages.length > 1 && presentLanguages.includes(languageFilter) ? languageFilter : null;
  const needle = query.trim().toLowerCase();
  const visible = sorted.filter(
    (l) => (!filterLanguage || l.language === filterLanguage) && (!needle || labelOf(l).toLowerCase().includes(needle))
  );

  const pageCount = compact ? Math.max(1, Math.ceil(visible.length / COMPACT_PAGE_SIZE)) : 1;
  const safePage = Math.min(page, pageCount - 1);
  const shown = compact ? visible.slice(safePage * COMPACT_PAGE_SIZE, (safePage + 1) * COMPACT_PAGE_SIZE) : visible;

  const selected = lessons.filter((l) => selectedIds.includes(l.id));
  const board = boardLanguageOf(selected);
  const activeLanguage = filterLanguage ?? activeLanguageOf(sorted, selectedIds, classLanguage);
  const pool = activeLanguage ? lessons.filter((l) => l.language === activeLanguage) : lessons;
  const allSelected = pool.length > 0 && selectedIds.length === pool.length && pool.every((l) => selectedIds.includes(l.id));

  const toggle = (id: string) => {
    if (mode === 'single') {
      onChange([id]);
      return;
    }
    const next = toggleLessonInOneLanguage(lessons, selectedIds, id);
    setSwitchedTo(next.switchedTo);
    onChange(next.ids);
  };

  if (lessons.length === 0) {
    return (
      <div className={cn('py-6 text-center', className)}>
        <BookOpen className="mx-auto mb-3 size-12 text-edu-ink" aria-hidden="true" />
        <p className="font-neo-body text-edu-ink">{t('education.classroomGame.noLessonsAvailable')}</p>
        {createHref && (
          <Link
            href={createHref}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-neo border-[3px] border-neo-black bg-neo-lime px-4 font-neo-display text-sm font-black text-neo-black shadow-hard-sm transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
          >
            <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
            {t('eduPickers.lesson.create', 'Create a word list')}
          </Link>
        )}
      </div>
    );
  }

  const boardName = board.language ? nativeLanguageName(board.language) : '';
  const notice = board.mixed
    ? { id: 'lesson-mixed-warning', text: t('eduPickers.lesson.mixedWarning', 'These lists use different languages. The board will use {language} letters.', { language: boardName }) }
    : null;

  return (
    <div className={cn('@container', compact ? 'space-y-2' : 'space-y-3', className)}>
      {mode === 'multi' && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id={headingId} className="font-neo-display text-lg text-edu-ink">{t('education.classroomGame.selectLessons')}</h3>
          <div className="flex items-center gap-2">
            <span className="rounded-neo border-2 border-neo-cyan bg-edu-surface px-2 py-1 font-neo-body text-sm font-bold text-edu-cyan-ink">
              {t(selectedIds.length === 1 ? 'education.classroomGame.lessonSelected' : 'education.classroomGame.lessonsSelected', { count: selectedIds.length })}
            </span>
            <button
              type="button"
              onClick={() => onChange(allSelected ? [] : pool.map((l) => l.id))}
              className={cn(
                'rounded-neo border-[3px] border-edu-line px-4 py-2.5 text-sm font-bold transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2',
                allSelected ? 'bg-edu-ink/20 text-edu-ink hover:bg-edu-ink/30' : 'bg-neo-cyan/20 text-edu-cyan-ink hover:bg-neo-cyan/30'
              )}
            >
              {allSelected
                ? t('education.classroomGame.deselectAll')
                : presentLanguages.length > 1 && activeLanguage
                  ? t('eduPickers.lesson.selectAllIn', 'Select all {language}', { language: nativeLanguageName(activeLanguage) })
                  : t('education.classroomGame.selectAllLessons')}
            </button>
          </div>
        </div>
      )}

      {presentLanguages.length > 1 && (
        <LanguagePicker
          testId="lesson-language-filter"
          variant="filter"
          hideLabel
          label={t('eduPickers.lesson.filterLabel', 'Show lists in')}
          allLabel={t('eduPickers.lesson.allLanguages', 'All')}
          options={presentLanguages}
          value={filterLanguage ?? 'all'}
          onChange={(code) => { setLanguageFilter(code); setPage(0); }}
        />
      )}

      {lessons.length > SEARCH_THRESHOLD && (
        <label className="relative block">
          <span className="sr-only">{t('eduPickers.lesson.searchLabel', 'Search word lists')}</span>
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-neo-black/60" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            placeholder={t('eduPickers.lesson.searchPlaceholder', 'Search your lists')}
            className={cn('w-full rounded-neo border-[3px] border-neo-black bg-neo-cream ps-9 pe-3 font-neo-body text-base text-neo-black shadow-hard-sm placeholder:text-neo-black/50 focus:outline-hidden focus:ring-3 focus:ring-neo-cyan', compact ? 'h-10' : 'h-11')}
          />
        </label>
      )}

      {notice && (
        <p
          data-testid={notice.id}
          className="flex items-start gap-2 rounded-neo border-2 border-neo-yellow bg-edu-surface px-3 py-2 font-neo-body text-sm font-bold text-edu-yellow-ink"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={3} aria-hidden="true" />
          {notice.text}
        </p>
      )}
      <p role="status" className={switchedTo ? 'font-neo-body text-sm text-edu-ink/85' : 'sr-only'}>
        {switchedTo
          ? t('eduPickers.lesson.boardSwitched', 'Board switched to {language}. One game plays in one language.', {
              language: nativeLanguageName(switchedTo),
            })
          : ''}
      </p>

      {visible.length === 0 ? (
        <p data-testid="lesson-picker-no-match" className="py-4 text-center font-neo-body text-sm text-edu-ink/80">
          {t('eduPickers.lesson.noMatch', 'No lists match "{query}"', { query: query.trim() })}
        </p>
      ) : (
        <div
          role={mode === 'single' ? 'radiogroup' : 'group'}
          aria-labelledby={mode === 'multi' ? headingId : labelledBy}
          className={cn('grid w-full gap-3', compact ? 'grid-cols-2 gap-2' : 'grid-cols-1 @md:grid-cols-2')}
        >
          {shown.map((lesson) => (
            <LessonPickerOption
              key={lesson.id}
              lesson={lesson}
              label={labelOf(lesson)}
              selected={selectedIds.includes(lesson.id)}
              onToggle={() => toggle(lesson.id)}
              mode={mode}
              radioName={radioName}
              compact={compact}
            />
          ))}
        </div>
      )}

      {compact && pageCount > 1 && (
        <nav data-testid="lesson-picker-pager" aria-label={t('eduPickers.lesson.pager', 'Pages of word lists')} className="flex items-center justify-center gap-3">
          <button
            type="button"
            data-testid="lesson-picker-prev"
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
            aria-label={t('common.previous', 'Previous')}
            className="grid size-11 place-items-center rounded-neo border-2 border-edu-line text-edu-ink rtl:rotate-180 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
          >
            <ChevronLeft className="size-5" strokeWidth={3} aria-hidden="true" />
          </button>
          <span className="min-w-12 text-center font-neo-body text-sm font-bold text-edu-ink" aria-live="polite">{safePage + 1} / {pageCount}</span>
          <button
            type="button"
            data-testid="lesson-picker-next"
            disabled={safePage === pageCount - 1}
            onClick={() => setPage(safePage + 1)}
            aria-label={t('common.next', 'Next')}
            className="grid size-11 place-items-center rounded-neo border-2 border-edu-line text-edu-ink rtl:rotate-180 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
          >
            <ChevronRight className="size-5" strokeWidth={3} aria-hidden="true" />
          </button>
        </nav>
      )}

      {mode === 'multi' && selectedIds.length > 1 && !board.mixed && (
        <p className="font-neo-body text-sm text-edu-ink">{t('education.classroomGame.multiLessonHelp')}</p>
      )}
    </div>
  );
}

export default LessonPicker;
