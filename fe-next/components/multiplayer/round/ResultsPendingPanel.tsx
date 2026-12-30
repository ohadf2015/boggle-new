import { Loader2 } from 'lucide-react';
import { AdaptiveMotion } from '@/components/motion/AdaptiveMotion';

interface ResultsPendingPanelProps {
  /** Left out for a host who did not play (projector). */
  score?: number;
  words?: number;
  t: (path: string) => string;
}

/** The round is over and the server's scores have not arrived yet. */
export function ResultsPendingPanel({ score, words, t }: ResultsPendingPanelProps) {
  return (
    <div className="flex-1 w-full bg-neo-navy edu-sky:bg-edu-page flex items-center justify-center">
      <AdaptiveMotion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="flex flex-col items-center gap-4 text-center px-6"
      >
        {score !== undefined && (
          <div className="border-3 border-neo-black rounded-neo shadow-hard px-6 py-4 bg-linear-to-br from-neo-yellow to-neo-orange">
            <div className="font-black text-neo-black text-3xl tabular-nums">
              {score.toLocaleString()}
            </div>
            <div className="font-bold uppercase tracking-wider text-neo-black/60 text-xs">
              {t('common.score')}
            </div>
          </div>
        )}
        {words !== undefined && (
          <div className="text-white/60 edu-sky:text-edu-ink/60 font-bold text-sm">
            {words} {t('common.words')}
          </div>
        )}
        <div className="flex items-center gap-2 text-white/60 edu-sky:text-edu-ink/60 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{t('game.calculatingResults')}</span>
        </div>
      </AdaptiveMotion.div>
    </div>
  );
}
