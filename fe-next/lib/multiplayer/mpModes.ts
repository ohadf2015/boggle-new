/**
 * The ONE list of modes a multiplayer lobby offers (host picker, joiner view,
 * TV wall). Random and Word Tower are not offered in multiplayer (Ohad,
 * 2026-12): a host picks a real game, and the server still accepts 'random'
 * from older clients. Colour and icon come from `getModePresentation`, so a
 * mode wears the same identity from lobby tile to countdown to results.
 */
import type { GameMode } from '../../shared/types/game';
import { getModePresentation, type ModeColorFamily } from './modePresentation';

export const MP_MODES = ['classic', 'word-hunt', 'wheel-rush', 'blast'] as const satisfies readonly GameMode[];
export type MpMode = (typeof MP_MODES)[number];

/** Admin/beta-only modes (the server enforces the same gate). Crossword is gated by board language too. */
export const MP_IN_WORK_MODES = ['crossword'] as const satisfies readonly GameMode[];
export type MpInWorkMode = (typeof MP_IN_WORK_MODES)[number];

export const DEFAULT_MP_MODE: MpMode = 'classic';

const OFFERED = new Set<string>([...MP_MODES, ...MP_IN_WORK_MODES]);
/** Modes a classroom lobby can carry that the arcade picker never offers. */
const CLASSROOM_ONLY = new Set<string>(['wordcraft']);

/**
 * What the lobby shows (and starts) for a stored pick. A leftover 'random',
 * Word Tower, an unknown value or nothing reads as classic; a classroom-only
 * pick passes through untouched for the classroom flow.
 */
export function mpLobbyMode(mode: string | null | undefined): GameMode {
  if (mode && (OFFERED.has(mode) || CLASSROOM_ONLY.has(mode))) return mode as GameMode;
  return DEFAULT_MP_MODE;
}

const NAME_KEY: Record<MpMode | MpInWorkMode, string> = {
  classic: 'gameModes.classic.name',
  'word-hunt': 'gameModes.wordHunt.name',
  'wheel-rush': 'gameModes.wheelRush.name',
  blast: 'gameModes.blast.name',
  crossword: 'gameModes.crossword.name',
};

export function mpModeNameKey(mode: string | null | undefined): string {
  const shown = mpLobbyMode(mode);
  return NAME_KEY[shown as MpMode | MpInWorkMode] ?? NAME_KEY[DEFAULT_MP_MODE];
}

export function mpModeColor(mode: string | null | undefined): ModeColorFamily {
  return getModePresentation(mpLobbyMode(mode)).color;
}
