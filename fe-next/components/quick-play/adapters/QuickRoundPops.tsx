'use client';

/** Quick Play classic's short pop for a first word, a golden-tile hit or a rare word: in the round's news slot, off the letters. */
import { RoundNews } from '@/components/game/RoundNews';
import { fitLine } from '@/components/game/fitLine';
import type { RoundPop } from '@/lib/quickPlay/roundPops';
import { cn } from '@/lib/utils';

type T = (key: string, params?: Record<string, string>) => string;

const POP_STYLE: Record<RoundPop['kind'], string> = {
  first: 'bg-neo-lime',
  golden: 'bg-neo-yellow',
  rare: 'bg-neo-pink',
};

export function QuickRoundPop({ pop, t }: { pop: RoundPop | null; t: T }) {
  if (!pop) return null;
  const text = pop.kind === 'first'
    ? t('quickLoop.pop.firstWord', { word: pop.word.toUpperCase() })
    : pop.kind === 'golden'
      ? t('quickLoop.pop.golden', { points: String(pop.points) })
      : t(pop.tier === 'epic' ? 'quickLoop.pop.epic' : 'quickLoop.pop.rare', { word: pop.word.toUpperCase() });
  return (
    <RoundNews key={`${pop.kind}-${pop.word}`}>
      {(shape) => (
        <p
          role="status"
          data-testid={`quick-round-pop-${pop.kind}`}
          className={cn(
            'animate-neo-pop flex w-full items-center justify-center rounded-neo border-3 border-neo-black px-3 text-center font-neo-display font-bold leading-tight text-neo-black shadow-hard',
            shape === 'card' && 'text-xl',
            POP_STYLE[pop.kind],
          )}
          style={shape === 'row' ? { fontSize: fitLine(text, '1rem') } : undefined}
        >
          {text}
        </p>
      )}
    </RoundNews>
  );
}
