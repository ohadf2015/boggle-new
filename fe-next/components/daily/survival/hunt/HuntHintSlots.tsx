'use client';

import React from 'react';
import { Quote, Tag } from 'lucide-react';

export function HuntHintSlots({
  showCategory,
  category,
  showExample,
  exampleSentence,
  targetWord,
  t,
}: {
  showCategory: boolean;
  category: string;
  showExample: boolean;
  exampleSentence: string;
  targetWord: string;
  t: (key: string) => string;
}) {
  return (
    <div className="shrink-0 flex flex-col items-center gap-1.5 shell:items-stretch shell:gap-0">
      <div className="shell:min-h-[22px]" data-testid="wordhunt-category-slot">
        {showCategory && (
          <span
            data-testid="hunt-hint-category"
            className="inline-flex max-w-full items-center gap-1 -rotate-1 rounded-lg border-2 border-neo-black bg-neo-purple px-2 py-0.5 text-xs font-black text-neo-white shadow-hard-sm"
          >
            <Tag aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t('wordHunt.survival.category')?.replace('{category}', category) || category}</span>
          </span>
        )}
      </div>
      <div className="shell:min-h-[22px]" data-testid="wordhunt-example-slot">
        {showExample && (
          <p
            data-testid="hunt-hint-example"
            className="flex items-start gap-1.5 text-start text-xs leading-snug text-neo-white/90"
          >
            <Quote aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neo-lime" />
            <span>
              <span className="sr-only">{t('wordHunt.survival.exampleSentence')}: </span>
              <span className="italic">{exampleSentence.replace(new RegExp(targetWord, 'gi'), '____')}</span>
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
