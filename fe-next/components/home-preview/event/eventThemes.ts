/**
 * The daily event's wardrobe: one costume and one poster colour per theme.
 * The day picks one, the same for every player, so the server HTML and the
 * first client paint agree. A holiday plugs in as a dated override.
 */
export interface EventTheme {
  id: string;
  /** Keyed mascot sprite under public/. */
  art: string;
  /** Poster colour: a `bg-neo-*` token class, written out so Tailwind keeps it. */
  bg: string;
  width: number;
  height: number;
}

export interface EventOverride {
  /** Inclusive YYYY-MM-DD range. */
  from: string;
  to: string;
  theme: EventTheme;
}

const sprite = (id: string, bg: string, width: number, height: number): EventTheme => ({ id, art: `/mascot/event/${id}.webp`, bg, width, height });

export const EVENT_THEMES: readonly EventTheme[] = [
  sprite('pirate', 'bg-neo-orange', 520, 440),
  sprite('astro', 'bg-neo-cyan', 445, 520),
  sprite('wizard', 'bg-neo-purple', 520, 508),
  sprite('party', 'bg-neo-lime', 492, 520),
  sprite('dj', 'bg-neo-pink', 520, 520),
  sprite('king', 'bg-neo-yellow', 388, 520),
  sprite('ninja', 'bg-neo-cream', 520, 445),
  sprite('chef', 'bg-neo-orange', 497, 520),
  sprite('hero', 'bg-neo-yellow', 520, 404),
  sprite('rocker', 'bg-neo-cyan', 483, 520),
  sprite('viking', 'bg-neo-lime', 479, 520),
  sprite('detective', 'bg-neo-pink', 434, 520),
  sprite('cowboy', 'bg-neo-cream', 520, 519),
  sprite('diver', 'bg-neo-purple', 502, 520),
  sprite('knight', 'bg-neo-yellow', 464, 520),
  sprite('sleepy', 'bg-neo-cyan', 520, 492),
  sprite('banana', 'bg-neo-purple', 332, 520),
  sprite('dino', 'bg-neo-pink', 411, 520),
  sprite('sumo', 'bg-neo-cyan', 424, 520),
  sprite('clown', 'bg-neo-cream', 425, 520),
  sprite('mummy', 'bg-neo-purple', 454, 520),
  sprite('hotdog', 'bg-neo-cyan', 455, 520),
  sprite('grandma', 'bg-neo-yellow', 419, 520),
  sprite('disco', 'bg-neo-pink', 420, 520),
  sprite('scientist', 'bg-neo-orange', 497, 520),
  sprite('vampire', 'bg-neo-lime', 520, 482),
  sprite('robot', 'bg-neo-cyan', 501, 520),
  sprite('bee', 'bg-neo-pink', 457, 520),
  sprite('lifeguard', 'bg-neo-cyan', 520, 519),
  sprite('painter', 'bg-neo-cream', 496, 520),
  sprite('yoga', 'bg-neo-lime', 506, 520),
  sprite('cactus', 'bg-neo-orange', 520, 500),
  sprite('sushi', 'bg-neo-pink', 520, 494),
  sprite('unicorn', 'bg-neo-yellow', 407, 520),
  sprite('builder', 'bg-neo-purple', 400, 520),
  sprite('toothfairy', 'bg-neo-orange', 520, 438),
];

/** Dated themes that take the day over the wardrobe (holidays). */
export const EVENT_OVERRIDES: readonly EventOverride[] = [];

const DAY_MS = 86_400_000;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** One shuffled pass through the whole wardrobe per block of days, so a costume returns only after every other has had a day. */
function deck(block: number): number[] {
  const order = EVENT_THEMES.map((_, i) => i);
  let seed = hash(`lexiclash-event-${block}`);
  for (let i = order.length - 1; i > 0; i -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** The theme for a YYYY-MM-DD day: shuffled day to day, never yesterday's twice. */
export function pickEventTheme(date: string, overrides: readonly EventOverride[] = EVENT_OVERRIDES): EventTheme {
  const at = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(at)) return EVENT_THEMES[0];
  const held = overrides.find((o) => date >= o.from && date <= o.to);
  if (held) return held.theme;
  const size = EVENT_THEMES.length;
  const dayNo = Math.floor(at / DAY_MS);
  const block = Math.floor(dayNo / size);
  const order = deck(block);
  // A block that would open on the costume the last one closed with swaps its first two days.
  const lastOfPrev = deck(block - 1)[size - 1];
  if (order[0] === lastOfPrev) [order[0], order[1]] = [order[1], order[0]];
  return EVENT_THEMES[order[dayNo - block * size]];
}
