/** Numbers both the rules and the screens need, apart from the rules so screens do not carry them. */
export const ANSWER_MS = 25_000;
export const MAX_BOTS = 5;
/** World Clash: how long the globe is open. */
export const GRAB_MS = 120_000;
/** Blast Arena: how long the towers stand. */
export const BLAST_MS = 100_000;
/** Blast Run has no clock to beat. This only closes a run somebody walked away from. */
export const RUN_MS = 20 * 60_000;
/** Classic: how long the board is open. */
export const FIND_MS = 90_000;
/** Its ending: a breath, one beat per player, and the word nobody found. */
export const ONLY_LEAD_MS = 1700;
export const ONLY_BEAT_MS = 1900;
export const ONLY_LAST_MS = 3000;
/** Word Hunt: how long a secret stays buried, what is left once somebody has it, and the look at it afterwards. */
export const HUNT_MS = 45_000;
export const LAST_CALL_MS = 9000;
export const DIG_MS = 5600;
/** What the secret is worth at this moment of the round. Everybody after the first gets half. */
export const potAt = (t: number) => Math.round(100 - 70 * Math.min(1, Math.max(0, t / HUNT_MS)));
/** The count at the end: a breath, one beat per player, and a moment for the winner. */
export const COUNT_LEAD_MS = 1400;
export const COUNT_BEAT_MS = 850;
export const COUNT_TAIL_MS = 1900;
/** World Clash, the last stretch: every word splashes, so nobody has won or lost before the end. */
export const RUSH_MS = 20_000;
