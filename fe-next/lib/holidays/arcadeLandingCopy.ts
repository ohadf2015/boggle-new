import type { ArcadeLandingPage } from './arcadeLanding';
import { ARCADE_COPY_EN } from './arcadeLandingCopyEn';
import { ARCADE_COPY_HE } from './arcadeLandingCopyHe';
import type { ArcadeGameCopy, ArcadeStep, ArcadeRelated, ArcadeLandingCopy } from './arcadeLandingCopyTypes';

export type { ArcadeGameCopy, ArcadeStep, ArcadeRelated, ArcadeLandingCopy };









const TABLE: Record<string, ArcadeLandingCopy> = { ...ARCADE_COPY_EN, ...ARCADE_COPY_HE };

export function arcadeLandingCopy(p: ArcadeLandingPage): ArcadeLandingCopy {
  const copy = TABLE[p.slug];
  if (!copy) throw new Error(`No arcade landing copy for ${p.slug}`);
  return copy;
}
