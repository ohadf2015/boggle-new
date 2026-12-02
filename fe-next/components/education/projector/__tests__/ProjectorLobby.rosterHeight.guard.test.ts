import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Every new row of students used to make the roster taller, pushing the words panel, the mode card and
 * the Start bar down under the teacher's cursor. In the single-column layout the roster now has a fixed
 * height and its list scrolls inside it.
 */
describe('Teacher lobby — the roster cannot push the Start bar around', () => {
  const lobbySource = readFileSync(resolve(__dirname, '..', 'ProjectorLobby.tsx'), 'utf8');
  const rosterSource = readFileSync(resolve(__dirname, '..', 'ProjectorRoster.tsx'), 'utf8');

  it('gives the roster a fixed height in the single-column layout', () => {
    expect(lobbySource).toMatch(/@max-5xl:h-\[clamp\(/);
  });

  it('scrolls the student list inside that height', () => {
    expect(rosterSource).toContain('@max-5xl:overflow-y-auto');
  });
});
