import type { ArcadeGameId } from './arcade/games';
import type { LandingFaq } from './landing';

export interface ArcadeGameCopy {
  name: string;
  blurb: string;
  how: string;
}

export interface ArcadeStep {
  title: string;
  body: string;
}

export interface ArcadeRelated {
  /** Locale-less path, e.g. "/hanukkah-word-game". */
  href: string;
  label: string;
}

export interface ArcadeLandingCopy {
  dateLocale: string;
  mascotLabel: string;
  /** Answer-first paragraph under the H1: what it is, who it's for, what it costs. */
  answer: string;
  liveBadge: string;
  soonBadge: string;
  offBanner: string;
  offUnknown: string;
  ctaPlay: string;
  /** The game the main button opens; defaults to the first one listed. */
  ctaGame?: ArcadeGameId;
  ctaTv: string;
  ctaOff: string;
  /** Locale-less path the off-season CTA opens. */
  ctaOffHref: string;
  gamesTitle: string;
  gamesBody: string;
  /** Chip on a holiday whose games aren't open yet; {start} is the opening day. */
  gamesOff: string;
  holidayHeading: Partial<Record<'hanukkah' | 'christmas', string>>;
  games: Partial<Record<ArcadeGameId, ArcadeGameCopy>>;
  seconds: string;
  onePhone: string;
  bigScreen: string;
  playOnTv: string;
  stepsTitle: string;
  steps: ArcadeStep[];
  relatedTitle: string;
  related: ArcadeRelated[];
  faqTitle: string;
  faqs: LandingFaq[];
  whenQ: string;
  whenA: string;
  whenUnknown: string;
  closingTitle: string;
  closingBody: string;
}
