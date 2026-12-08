import type { ReactNode } from 'react';
import type { ArtCtx } from './kit';

export interface HeadDef {
  d: string;
  /** ear centre x (left); null = no ears */
  earX: number | null;
  /** fixed costume color (overrides skin for head + neck) */
  costume?: string;
  /** draws its own nose anatomy → skip the nose part */
  ownNose?: boolean;
  /** blush reads wrong on this material */
  noBlush?: boolean;
  /** extra art clipped inside the head (texture, facets) */
  inner?: (ctx: ArtCtx) => ReactNode;
  /** art drawn ABOVE hair (cat ears, horns, antenna) */
  top?: (ctx: ArtCtx) => ReactNode;
  /** art drawn behind the head (fins, glow) */
  behind?: (ctx: ArtCtx) => ReactNode;
  /** horizontal scale for hair drawn for the 44-wide square head (default 1) */
  hairScale?: number;
}
