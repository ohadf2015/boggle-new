import type { ArcadeGameId } from './arcade/games';
import type { LandingFaq, LandingLocale } from './landing';

export interface LandingFeature {
  art: string;
  title: string;
  body: string;
}

export interface LandingCopy {
  dateLocale: string;
  mascot: string;
  mascotLabel: string;
  intro: string;
  liveBadge: string;
  soonBadge: string;
  offBanner: string;
  offUnknown: string;
  ctaLive: string;
  ctaOff: string;
  ctaDaily: string;
  insideTitle: string;
  features: LandingFeature[];
  arcadeTitle: string;
  arcadeBody: string;
  arcadeOff: string;
  arcade: Partial<Record<ArcadeGameId, { name: string; blurb: string }>>;
  eggTitle: string;
  eggBody: string;
  faqTitle: string;
  faqs: LandingFaq[];
  whenQ: string;
  whenA: string;
  whenUnknown: string;
  closingTitle: string;
  closingBody: string;
}

export type LandingCopyTable = Partial<Record<LandingLocale, LandingCopy>>;
