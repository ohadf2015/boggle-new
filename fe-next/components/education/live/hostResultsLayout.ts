import type { ClassroomBossStatus } from '@/shared/types/classroomBoss';
import type { TvRecap } from '@/components/education/results/tvRecapModel';

export interface HostResultsLayout {
  /** The boss fight ended: its verdict card takes the top of the wall, so the rest gets less height. */
  bossOver: boolean;
  showPodium: boolean;
  /** "Nobody scored" card in the podium's place. */
  showEmpty: boolean;
  /** Podium or empty card: the wide column exists. */
  hasStage: boolean;
  /** The class numbers stand under the winner, so the side column holds coverage and actions. */
  numbersUnderWinner: boolean;
  /** The missed words grow to the podium's height, so the side column never ends in a blank half. */
  fillSide: boolean;
  /** Keeps the podium's aspect ratio inside the height the other blocks leave free. */
  podiumWidth: string;
}

const PODIUM_WIDTH = {
  boss: '@5xl/results:w-[min(100%,calc((100cqh-27rem)*1.768))]',
  plain: '@5xl/results:w-[min(100%,calc((100cqh-16rem)*1.768))]',
  numbers: '@5xl/results:w-[min(100%,calc((100cqh-21rem)*1.768))] @[96rem]/results:w-[min(100%,calc((100cqh-25rem)*1.768))]',
} as const;

export function hostResultsLayout({ podium, outcome, bossStatus, phone, practiceLeads }: Pick<TvRecap, 'podium' | 'outcome'> & {
  bossStatus: ClassroomBossStatus | undefined;
  phone: boolean;
  practiceLeads: boolean;
}): HostResultsLayout {
  const bossOver = bossStatus === 'defeated' || bossStatus === 'escaped';
  // A boss round's points can all be zero while the class dealt real damage: then the boss card is the story.
  const showPodium = podium.length > 0 && (!bossOver || outcome.celebrate);
  const showEmpty = outcome.kind === 'empty' && !bossOver;
  const hasStage = showPodium || showEmpty;
  const numbersUnderWinner = showPodium && !phone && !bossOver;
  return {
    bossOver,
    showPodium,
    showEmpty,
    hasStage,
    numbersUnderWinner,
    fillSide: hasStage && !phone && !bossOver && practiceLeads,
    podiumWidth: bossOver ? PODIUM_WIDTH.boss : numbersUnderWinner ? PODIUM_WIDTH.numbers : PODIUM_WIDTH.plain,
  };
}
