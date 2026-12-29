import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

const src = readFileSync(join(__dirname, '../HomeClassDesk.tsx'), 'utf8');
const desk = src.slice(src.indexOf('export function HomeClassDesk('), src.indexOf('function NextLesson('));
const active = src.slice(src.indexOf('function ActiveClassBlocks('));

describe('Teacher Home next-lesson card position', () => {
  it('Given a class with no students yet, When the desk lists its blocks, Then the first-lesson ask comes straight after the hero, before anything about results', () => {
    const emptyBranch = desk.slice(desk.indexOf('{empty ? ('), desk.indexOf(') : (', desk.indexOf('{empty ? (')));
    expect(desk.indexOf('{empty ? (')).toBeGreaterThan(desk.indexOf('<HomeHero'));
    expect(emptyBranch).toContain('<NextLesson');
    expect(emptyBranch).not.toMatch(/HomeDeskBoard|HomeWeekChallenge|ActiveClassBlocks/);
  });

  it('Given a class with students, When the desk lists its blocks, Then the booked-lesson card stays after the desk board and the week challenge', () => {
    const at = (needle: string) => active.indexOf(needle);
    expect(at('<HomeDeskBoard')).toBeGreaterThan(-1);
    expect(at('<HomeWeekChallenge')).toBeGreaterThan(at('<HomeDeskBoard'));
    expect(at('<NextLesson')).toBeGreaterThan(at('<HomeWeekChallenge'));
  });

  it('Given the next-lesson card, When it mounts on Home, Then it reserves space only for a class with no students (the card above the desk)', () => {
    const card = readFileSync(join(__dirname, '../HomeNextLesson.tsx'), 'utf8');
    expect(card).toMatch(/reserveSpace=\{memberCount === 0\}/);
  });
});
