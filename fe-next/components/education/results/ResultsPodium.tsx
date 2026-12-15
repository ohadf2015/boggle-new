/**
 * ResultsPodium — the first thing the room sees when a game ends.
 *
 * Three plinths, winner in the middle and tallest. Kahoot draws flat bars in
 * one purple; this is colour-coded, hard-shadowed and rotated a hair off true,
 * so the winner's plinth reads as an object on the wall rather than a chart
 * column.
 *
 * It PAINTS ON MOUNT. The plinths used to rise bottom-up on staged
 * `animation-delay` over `animate-neo-pop`, whose first keyframe is
 * `opacity: 0` — with `animationFillMode: 'both'` the backwards fill held the
 * winner invisible for the whole 450ms delay. A capture read the full
 * standings out of the a11y tree while the screenshot showed an empty screen
 * (Pitfall Class 5).
 *
 * THE REVEAL IS BACK, AND IT IS NOT AN ENTRANCE TWEEN. Pass `stage` (from
 * `useRoundEndReveal`) and the room gets third, second, a beat, then the
 * winner. What is staged is the CONTENT of a placard that is already drawn:
 * from the first frame there are three full-height coloured plinths on the
 * wall, and the names and scores land inside them on a transform-only scale.
 * So a screenshot taken at any instant of the reveal shows a podium — and an
 * un-revealed plinth is `aria-hidden`, so the a11y tree can never read out a
 * name the pixels are not showing. Omit `stage` and everything is revealed
 * from the first frame, which is what the non-classroom callers get.
 *
 * DOM order is rank order (1, 2, 3) — a screen reader hears the standings — and
 * `order-*` does the 2-1-3 staging only once there is room for three columns.
 * On a phone the plinths stack in rank order, which is the readable shape.
 *
 * Shared by the classroom results card and the Vocab Quiz projector so the two
 * modes celebrate identically. Takes `t` as a prop, not the context, because
 * the projector already threads a translate function through.
 */

'use client';

import { Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FINAL_STAGE, isRevealed, type RoundEndStage } from '@/lib/education/roundEndStage';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';

export interface PodiumEntry {
  username: string;
  score: number;
  /** 1, 2 or 3 — decided by the server, never recomputed here. */
  rank: number;
  /** Optional sub-line: "3 of 4 words", "9 correct". Omitted when unknown. */
  detail?: string;
  avatar?: CustomAvatarConfig | null;
}

export interface ResultsPodiumProps {
  entries: PodiumEntry[];
  size?: 'card' | 'projector';
  /**
   * Classroom opt-in. Omitted (every non-classroom caller) means every placing
   * is readable from the first frame — the static podium, unchanged.
   */
  stage?: RoundEndStage;
  layout?: 'auto' | 'row';
  t: (key: string, params?: Record<string, string | number>) => string;
}

/** Plinth height in rem — the whole point of a podium is that 1st is tallest. */
const HEIGHT: Record<number, { card: number; row: number; projector: number }> = {
  1: { card: 6.5, row: 5, projector: 12 },
  2: { card: 5, row: 4, projector: 9 },
  3: { card: 4, row: 3.25, projector: 7 },
};

const MIN_HEIGHT_CLASS: Record<number, { card: string; row: string; projector: string }> = {
  1: { card: 'min-h-[6.5rem]', row: 'min-h-[5rem]', projector: 'min-h-[min(12rem,15dvh)]' },
  2: { card: 'min-h-[5rem]', row: 'min-h-[4rem]', projector: 'min-h-[min(9rem,12dvh)]' },
  3: { card: 'min-h-[4rem]', row: 'min-h-[3.25rem]', projector: 'min-h-[min(7rem,9dvh)]' },
};

/**
 * Gold, silver, bronze in the neo palette. Exported because the student's own
 * placing card rhymes with the podium on purpose — one map, so the two screens
 * cannot drift to different silvers.
 */
export const RANK_FILL: Record<number, string> = {
  1: 'bg-neo-yellow',
  2: 'bg-neo-cyan',
  3: 'bg-neo-pink',
};

const TILT: Record<number, string> = {
  1: '',
  2: '-rotate-1',
  3: 'rotate-1',
};

const COLUMN: Record<number, string> = {
  1: 'sm:order-2',
  2: 'sm:order-1',
  3: 'sm:order-3',
};

const ROW_COLUMN: Record<number, string> = {
  1: 'order-2',
  2: 'order-1',
  3: 'order-3',
};


/**
 * The placard's two states, both transform-only. A plinth waiting its turn sits
 * a hair small and tilted — visibly a plinth, visibly empty — and snaps to true
 * on reveal. No opacity is touched at any point, by anything.
 */
const REVEAL_MOTION =
  'transition-transform duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] motion-reduce:transition-none';

export function ResultsPodium({ entries, size = 'card', stage = FINAL_STAGE, layout = 'auto', t }: ResultsPodiumProps) {
  if (entries.length === 0) return null;
  const projector = size === 'projector';
  const row = !projector && layout === 'row';
  const scale = projector ? 'projector' : row ? 'row' : 'card';

  return (
    <ol
      aria-label={t('education.results.podium.title')}
      className={cn(
        'flex justify-center',
        row ? 'flex-row items-end gap-2' : 'flex-col sm:flex-row sm:items-end gap-3 sm:gap-4',
        projector && 'pt-10'
      )}
    >
      {entries.map((entry) => {
        const rank = entry.rank;
        const height = (HEIGHT[rank] ?? HEIGHT[3])[scale];
        const minHeightClass = (MIN_HEIGHT_CLASS[rank] ?? MIN_HEIGHT_CLASS[3])[scale];
        const revealed = isRevealed(rank, stage);
        return (
          <li
            key={entry.username}
            data-testid={`podium-place-${rank}`}
            data-rank={String(rank)}
            data-plinth-height={String(height)}
            data-revealed={String(revealed)}
            // The pixels and the screen reader say the same thing at the same
            // time: a plinth whose name has not landed yet is not readable.
            aria-hidden={revealed ? undefined : true}
            className={cn(
              'flex-1 flex flex-col items-center',
              row ? cn('min-w-0 max-w-[8rem]', ROW_COLUMN[rank] ?? 'order-3') : cn('sm:max-w-[14rem]', COLUMN[rank] ?? 'sm:order-3')
            )}
          >
            {/* Name cap — sits on the plinth like a placard. */}
            <div
              className={cn(
                'relative z-10 w-full rounded-neo border-[2px] border-neo-cream edu-sky:border-edu-line bg-neo-navy-elevated edu-sky:bg-edu-surface',
                row ? 'px-2 py-1 text-center shadow-hard-sm' : 'px-3 py-2 text-center shadow-hard-sm',
                TILT[rank],
                REVEAL_MOTION,
                revealed ? 'scale-100' : 'scale-95'
              )}
            >
              {rank === 1 && revealed && (
                <Crown
                  data-testid="podium-crown"
                  className={cn(
                    'absolute start-1/2 -translate-x-1/2 rtl:translate-x-1/2 text-neo-yellow edu-sky:text-edu-yellow-ink',
                    // Clear of the placard, not on it. Caught on the projector:
                    // a 40px crown at -top-4 dropped two-thirds of itself into a
                    // text-3xl name and struck it through. The offset tracks the
                    // icon so the crown sits ABOVE the board in both sizes.
                    projector ? '-top-9' : '-top-6',
                    // The ONE moving thing on the screen, and it is a 28px icon:
                    // a transform-only rotate, never an opacity tween, so no
                    // plinth can ever be caught mid-fade (Class 5).
                    'animate-neo-wobble motion-reduce:animate-none',
                    projector ? 'w-10 h-10' : 'w-7 h-7'
                  )}
                  aria-hidden
                />
              )}
              <p
                className={cn(
                  'font-neo-display font-bold text-neo-white edu-sky:text-edu-ink truncate',
                  projector ? 'text-2xl [@media(min-height:1000px)]:text-3xl' : row ? 'text-sm' : 'text-base'
                )}
              >
                {/* An em-dash placeholder, not a blank: the placard keeps its
                    height, so nothing on the wall moves when the name lands. */}
                {revealed ? entry.username : '—'}
              </p>
            </div>

            {/* The plinth itself — drawn at full height and full colour from
                the first frame, whatever the stage. This is the object a
                screenshot always catches. */}
            <div
              // MIN-height, not height. At projector scale the rank digit, the
              // score and the "3 of 30 words" sub-line together stand taller
              // than the 7rem third-place block, and a fixed height simply let
              // them hang out of the bottom of it — seen on a real wall with
              // three players. The step between the three placings is what the
              // number is for; it is not a promise the content has to keep.
              data-plinth
              className={cn(
                '-mt-1 w-full flex flex-col items-center justify-center gap-0.5',
                row ? 'py-1' : 'py-2',
                minHeightClass,
                'rounded-neo border-[2px] border-neo-black shadow-hard',
                'text-neo-black',
                RANK_FILL[rank] ?? RANK_FILL[3]
              )}
            >
              <span
                className={cn(
                  // 60% black on the pink third-place fill measured 3.47:1.
                  // 80% clears AA on all three fills (4.91 / 10.57 / 11.01).
                  'font-neo-display font-black leading-none opacity-80',
                  projector ? 'text-xl [@media(min-height:1000px)]:text-2xl' : row ? 'text-xs' : 'text-sm'
                )}
                aria-hidden
              >
                {rank}
              </span>
              <span
                className={cn(
                  'font-neo-display font-black tabular-nums leading-none',
                  REVEAL_MOTION,
                  revealed ? 'scale-100' : 'scale-90',
                  projector ? 'text-5xl [@media(min-height:1000px)]:text-6xl' : row ? 'text-2xl' : 'text-3xl'
                )}
              >
                {revealed ? entry.score : '·····'}
              </span>
              {entry.detail && revealed && (
                <span
                  data-testid={`podium-detail-${rank}`}
                  className={cn('font-neo-body font-bold opacity-80', projector ? 'text-lg [@media(min-height:1000px)]:text-xl' : row ? 'text-xs leading-tight' : 'text-xs')}
                >
                  {entry.detail}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default ResultsPodium;
