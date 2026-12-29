/**
 * Depth blocks for the older education landing pages.
 *
 * The pages these render on lose their SERPs to 3,000-word teacher-blog
 * listicles. What they can offer that a listicle cannot is the mechanism: what
 * the product actually does, stated in numbers that come from constants in this
 * repo rather than from marketing. So each block is a question a teacher would
 * type, an answer short enough to be quoted whole, and a handful of specifics.
 *
 * The `data-answer` attribute is the same hook `buildEducationLandingJsonLd`
 * marks `speakable` on the newer pages: it gives an AI answer engine one
 * self-contained passage to lift instead of stitching one out of hero copy.
 * Answers are deliberately 40-60 words — long enough to stand alone, short
 * enough to survive being quoted.
 */

export type DepthSection = {
  /** Renders as an H2 — a question a teacher would actually search. */
  heading: string;
  /** Self-contained 40-60 word answer. Marked `data-answer` for speakable. */
  answer: string;
  /** Concrete specifics. Every one of these must be checkable in the codebase. */
  points: string[];
};
