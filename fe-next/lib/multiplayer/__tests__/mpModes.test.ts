import { describe, it, expect } from 'vitest';
import {
  MP_MODES,
  MP_IN_WORK_MODES,
  DEFAULT_MP_MODE,
  mpLobbyMode,
  mpModeNameKey,
  mpModeColor,
} from '../mpModes';
import { getModePresentation } from '../modePresentation';

describe('mpModes — the one multiplayer mode list', () => {
  it('Given the lobby, Then it offers classic, word hunt, wheel rush and blast in that order', () => {
    expect(MP_MODES).toEqual(['classic', 'word-hunt', 'wheel-rush', 'blast']);
  });

  it('never offers Random or Word Tower in multiplayer', () => {
    const all: readonly string[] = [...MP_MODES, ...MP_IN_WORK_MODES];
    expect(all).not.toContain('random');
    expect(all).not.toContain('word-tower');
  });

  it('defaults a new room to classic', () => {
    expect(DEFAULT_MP_MODE).toBe('classic');
  });

  it.each([
    ['random', 'classic'],
    [null, 'classic'],
    [undefined, 'classic'],
    ['', 'classic'],
    ['word-tower', 'classic'],
    ['nonsense', 'classic'],
    ['blast', 'blast'],
    ['word-hunt', 'word-hunt'],
    ['wheel-rush', 'wheel-rush'],
    ['crossword', 'crossword'],
  ])('Given a stored pick %s, Then the lobby shows %s', (stored, shown) => {
    expect(mpLobbyMode(stored as string | null | undefined)).toBe(shown);
  });

  it('leaves a classroom-only pick (wordcraft) to the classroom flow', () => {
    expect(mpLobbyMode('wordcraft')).toBe('wordcraft');
  });

  it('names each mode with the picker keys', () => {
    expect(mpModeNameKey('classic')).toBe('gameModes.classic.name');
    expect(mpModeNameKey('word-hunt')).toBe('gameModes.wordHunt.name');
    expect(mpModeNameKey('wheel-rush')).toBe('gameModes.wheelRush.name');
    expect(mpModeNameKey('blast')).toBe('gameModes.blast.name');
    expect(mpModeNameKey('crossword')).toBe('gameModes.crossword.name');
    expect(mpModeNameKey('random')).toBe('gameModes.classic.name');
  });

  it('gives every offered mode its own colour from the shared presentation registry', () => {
    const colours = MP_MODES.map(mpModeColor);
    expect(new Set(colours).size).toBe(MP_MODES.length);
    for (const mode of MP_MODES) expect(mpModeColor(mode)).toBe(getModePresentation(mode).color);
  });
});
