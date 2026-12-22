'use client';

import React from 'react';
import { Activity } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { RoundEventStrip } from '@/components/game/RoundNews';

interface EarthquakeWarningProps {
  isVisible: boolean;
}

/** The seconds before an earthquake: a strip in the round's news slot, so the last words can still be played. */
export const EarthquakeWarning: React.FC<EarthquakeWarningProps> = ({ isVisible }) => {
  const { t } = useLanguage();
  if (!isVisible) return null;
  return <RoundEventStrip tone="earthquake" icon={Activity} title={t('earthquake.warning')} effect={t('earthquake.effect')} />;
};
