import { Shuffle, Lightbulb } from 'lucide-react';
import { AdaptiveMotion, AdaptiveAnimatePresence } from '@/components/motion/AdaptiveMotion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BlastStuckNoticeProps {
  noWordsRemaining: boolean;
  isComplete: boolean;
  isDeadEnd: boolean;
  onShuffle: () => void;
  t: (key: string) => string | undefined;
}

export function BlastStuckNotice({ noWordsRemaining, isComplete, isDeadEnd, onShuffle, t }: BlastStuckNoticeProps) {
  return (
    <AdaptiveAnimatePresence>
      {noWordsRemaining && !isComplete && !isDeadEnd && (
        <AdaptiveMotion.div
          initial={{ scale: 0.6, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 10 }}
          transition={{ type: 'spring', stiffness: 380, damping: 22 }}
          className="absolute inset-x-0 bottom-2 z-50 shell:static shell:shrink-0 [@media(max-height:740px)]:static [@media(max-height:740px)]:shrink-0 px-4 max-w-[360px] md:max-w-[480px] mx-auto w-full pb-safe"
          data-testid="blast-stuck-notice"
        >
          <div
            className={cn(
              'flex items-center justify-between gap-3 px-4 py-2.5',
              'rounded-neo border-3 border-neo-black shadow-hard',
              'bg-linear-to-r from-neo-purple via-neo-pink to-neo-purple',
              'font-neo-display font-black uppercase tracking-wider text-sm text-neo-white',
            )}
            style={{ textShadow: '0 0 12px rgba(255,20,147,0.65)', boxShadow: '0 0 24px rgba(139,92,246,0.55), 3px 3px 0 #000' }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Lightbulb className="w-5 h-5 shrink-0" strokeWidth={2.75} />
              <span className="truncate">{t('blast.stuck')}</span>
            </div>
            <Button
              size="sm"
              onClick={onShuffle}
              className="border-2 border-neo-black shadow-hard-sm hover:shadow-hard active:shadow-hard-pressed bg-neo-lime text-neo-black font-neo-display font-black uppercase text-xs shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5 me-1" strokeWidth={2.75} />
              {t('blast.shuffle')}
            </Button>
          </div>
        </AdaptiveMotion.div>
      )}
    </AdaptiveAnimatePresence>
  );
}
