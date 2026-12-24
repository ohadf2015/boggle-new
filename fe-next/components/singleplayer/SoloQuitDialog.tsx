'use client';

import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { useLanguage } from '@/contexts/LanguageContext';
import type { useSinglePlayerCore } from './game/hooks/useSinglePlayerCore';

type SoloQuitCore = Pick<
  ReturnType<typeof useSinglePlayerCore>,
  'showQuitConfirm' | 'setShowQuitConfirm' | 'quitConfirmMessage' | 'confirmQuit'
>;

/** Every board on useSinglePlayerCore must render this: its guard blocks Back and waits for the answer. */
export function SoloQuitDialog({ core }: { core: SoloQuitCore }) {
  const { t } = useLanguage();
  return (
    <ConfirmationDialog
      open={core.showQuitConfirm}
      onOpenChange={core.setShowQuitConfirm}
      title={t('singlePlayer.quitConfirmTitle')}
      description={core.quitConfirmMessage}
      confirmText={t('common.quit')}
      cancelText={t('common.cancel')}
      onConfirm={core.confirmQuit}
      variant="warning"
    />
  );
}
