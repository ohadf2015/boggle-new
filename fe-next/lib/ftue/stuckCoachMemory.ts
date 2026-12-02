/**
 * Memory for the stuck-player coach, per mode. "Experienced" is known from this
 * device alone, because guest game counters skip Blast and the wheels. A scored
 * word ends coaching for good. A showing alone does not: a player who saw the
 * coach once and still has not scored gets one more round of help, then none.
 */

export type StuckCoachMode =
  | 'classic'
  | 'wordHunt'
  | 'dailyWordHunt'
  | 'wheelRush'
  | 'dailyWheel'
  | 'blast'
  | 'singlePlayer'
  | 'adventure';

export type StuckCoachMark = 'shown' | 'found';

// Stored values: 'shown' = coached once, 'shown2' = coached twice, 'found' = scored.

export interface StuckCoachStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const stuckCoachKey = (mode: StuckCoachMode) => `lc_stuck_coach_v1_${mode}`;

const LEGACY_FLAGS: Partial<Record<StuckCoachMode, (s: StuckCoachStorage) => boolean>> = {
  classic: (s) => {
    try {
      return JSON.parse(s.getItem('lexiclash_contextual_guidance') ?? '{}')?.stuckCoachShown === true;
    } catch {
      return false;
    }
  },
  wordHunt: (s) => s.getItem('mp_ftue_drag_v1') === 'dismissed',
  wheelRush: (s) => s.getItem('mp_ftue_drag_v1') === 'dismissed',
  dailyWheel: (s) => s.getItem('ww_ftue_drag_v1') === 'dismissed',
};

function defaultStorage(): StuckCoachStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function isModeCoached(
  mode: StuckCoachMode,
  storage: StuckCoachStorage | null = defaultStorage(),
): boolean {
  if (!storage) return true;
  try {
    const mark = storage.getItem(stuckCoachKey(mode));
    // Only a bare 'shown' (coached once, never scored) still earns another round of help.
    if (mark && mark !== 'shown') return true;
    return LEGACY_FLAGS[mode]?.(storage) ?? false;
  } catch {
    return true;
  }
}

export function rememberMode(
  mode: StuckCoachMode,
  mark: StuckCoachMark,
  storage: StuckCoachStorage | null = defaultStorage(),
): void {
  try {
    if (!storage) return;
    const current = storage.getItem(stuckCoachKey(mode));
    if (current === 'found' || current === 'shown2') return;
    storage.setItem(stuckCoachKey(mode), mark === 'shown' && current === 'shown' ? 'shown2' : mark);
  } catch {
    /* blocked storage reads as "coached" anyway */
  }
}

/** The player has scored a word in this mode on this device, so no coach or nudge applies. */
export function hasFoundWordInMode(
  mode: StuckCoachMode,
  storage: StuckCoachStorage | null = defaultStorage(),
): boolean {
  try {
    return storage?.getItem(stuckCoachKey(mode)) === 'found';
  } catch {
    return false;
  }
}
