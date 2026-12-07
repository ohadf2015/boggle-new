'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { openMissedWordsPracticeSheet } from '@/lib/education/missedWordsPracticeSheet';
import { openUnpluggedReteachPrintablePack } from '@/lib/education/unpluggedReteachPrintablePack';
import { buildMissGapPracticeShareUrl } from '@/lib/education/missGapPracticeShare';
import type { ClassGapSharePayload } from '@/lib/education/classGapShare';
import { shareWithFallback } from '@/utils/shareWithFallback';
import { UnpluggedToolsBar } from './UnpluggedToolsBar';

/** Print sheet, print pack and share buttons for the projector reteach screens. */
export function UnpluggedMissGapTools({ payload }: { payload: ClassGapSharePayload }) {
  const { t, language } = useLanguage();
  const words = payload.missedWords;
  const lesson = payload.lesson || t('education.results.title');
  const [missGapShareState, setMissGapShareState] = useState<'idle' | 'copied' | 'shared'>('idle');

  const printLabels = () => ({
    title: t('education.results.printPracticeSheetTitle', { lesson: payload.lesson }),
    subtitle: t('education.results.printPracticeSheetSubtitle'),
    writeLabel: t('education.results.printPracticeSheetWriteLabel'),
    sentenceLabel: t('education.results.printPracticeSheetSentenceLabel'),
    nameLine: t('education.results.printPracticeSheetNameLine'),
    dateLine: t('education.results.printPracticeSheetDateLine'),
    footer: t('education.results.printPracticeSheetFooter'),
  });

  const handlePrint = () => {
    if (words.length === 0) return;
    openMissedWordsPracticeSheet({
      lesson: payload.lesson,
      teacher: payload.teacher,
      missedWords: words,
      locale: payload.locale || language,
      labels: printLabels(),
    });
  };

  const handlePrintPack = () => {
    if (words.length === 0) return;
    openUnpluggedReteachPrintablePack({
      lesson: payload.lesson,
      teacher: payload.teacher,
      missedWords: words,
      found: payload.found,
      total: payload.total,
      locale: payload.locale || language,
      labels: {
        ...printLabels(),
        footer: t('education.results.unpluggedReteachPackFooter'),
        packTitle: t('education.results.unpluggedReteachPackTitle', { lesson }),
        packSubtitle: t('education.results.unpluggedReteachPackSubtitle'),
        packFoil: t('education.results.unpluggedReteachPackFoil'),
        qrHint: t('education.results.unpluggedReteachPackQrHint'),
        packHowTo: t('education.results.unpluggedReteachPackHowTo'),
        practiceHeading: t('education.results.unpluggedReteachPackPracticeHeading'),
      },
    });
  };

  const handleShareMissGapPractice = async () => {
    if (words.length === 0) return;
    const url = buildMissGapPracticeShareUrl(payload);
    const text = t('education.results.shareMissGapPracticeText', {
      lesson,
      missed: words.join(', '),
    });
    const result = await shareWithFallback({
      title: t('education.results.shareMissGapPracticeTitle'),
      text,
      url,
      clipboardText: `${text}\n${url}`,
    });
    if (result === 'copied' || result === 'shared') setMissGapShareState(result);
  };

  return (
    <UnpluggedToolsBar
      printSheetLabel={t('education.results.printPracticeSheet')}
      printPackLabel={t('education.results.printUnpluggedReteachPack')}
      shareLabel={t('education.results.shareMissGapPractice')}
      shareCopiedLabel={t('education.results.shareMissGapPracticeCopied')}
      shared={missGapShareState !== 'idle'}
      onPrintSheet={handlePrint}
      onPrintPack={handlePrintPack}
      onShare={handleShareMissGapPractice}
    />
  );
}
