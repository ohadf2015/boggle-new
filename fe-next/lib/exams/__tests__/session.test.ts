import { describe, expect, it } from 'vitest';
import { EXAM_MINUTES, EXAM_QUESTIONS, EXAM_SECTIONS } from '../shape';
import { buildBank, isShownChoiceCorrect, optionOrder } from '../bank';
import { pCorrect } from '../irt';
import { seededRandom } from '../random';
import { examResult, isFinished, LATE_GRACE_MS, openSection, publicSection, startExam, submitSection, type ExamKind, type ExamState } from '../session';
import type { Item } from '../types';
import { fakeEntries } from './fakeBank';

const bank = buildBank(fakeEntries(), 'full');
const T0 = Date.parse('2027-01-02T09:00:00Z');

function take(kind: ExamKind, answer: (item: Item) => boolean | null, seed = 's', seen = new Set<string>()): ExamState {
  let state = startExam(bank, kind, seed, seen);
  let now = T0;
  while (!isFinished(state)) {
    state = openSection(state, now);
    const given: Record<string, number | null> = {};
    for (const id of state.sections[state.current].itemIds) {
      const item = bank.items.get(id)!;
      const right = optionOrder(item, seed).indexOf(0);
      const result = answer(item);
      given[id] = result === null ? null : result ? right : (right + 1) % 4;
    }
    now += 60_000;
    state = submitSection(bank, state, given, now, seen);
  }
  return state;
}

describe('practice exam', () => {
  it('has the shape and clock we describe: 23 questions in 39 minutes, a clock per section', () => {
    expect(EXAM_QUESTIONS).toBe(23);
    expect(EXAM_MINUTES).toBe(39);
    expect(EXAM_SECTIONS.map((s) => s.type)).toEqual(['sc', 'sc', 'rc', 'rs', 'rs', 'sc']);
  });

  it('gets harder for a student who answers right and easier for one who does not', () => {
    const level = (state: ExamState) => state.sections.slice(1).flatMap((s) => s.itemIds).reduce((n, id) => n + bank.items.get(id)!.level, 0) / 19;
    expect(level(take('adaptive', () => true))).toBeGreaterThan(3.8);
    expect(level(take('adaptive', () => false))).toBeLessThan(2.2);
  });

  it('never repeats a question inside an exam or from an earlier one', () => {
    const first = take('adaptive', () => true, 'one');
    const ids = first.sections.flatMap((s) => [...s.itemIds, ...(s.passageId ? [s.passageId] : [])]);
    expect(new Set(ids).size).toBe(ids.length);
    const second = take('adaptive', () => true, 'two', new Set(ids));
    expect(second.sections.flatMap((s) => s.itemIds).filter((id) => ids.includes(id))).toEqual([]);
    expect(second.reused).toBe(false);
  });

  it('says so when fresh questions ran out', () => {
    expect(take('adaptive', () => true, 'x', new Set([...bank.items.keys(), ...bank.passages.keys()])).reused).toBe(true);
  });

  it('keeps practice questions out of scored exams', () => {
    const pools = new Set(take('adaptive', () => true).sections.flatMap((s) => s.itemIds).map((id) => bank.items.get(id)!.pool));
    expect([...pools]).toEqual(['exam']);
  });

  it('the fixed test is the same for everybody', () => {
    const ids = (s: ExamState) => s.sections.map((x) => x.itemIds);
    expect(ids(take('fixed', () => true, 'a'))).toEqual(ids(take('fixed', () => false, 'b')));
  });

  it('sends the browser no key, skill, level or explanation', () => {
    const state = openSection(startExam(bank, 'adaptive', 's', new Set()), T0);
    const text = JSON.stringify(publicSection(bank, state, T0));
    for (const word of ['explanation', 'correct', 'skill', 'level', '"b":', 'הסבר']) expect(text).not.toContain(word);
  });

  it('shuffles the right answer over all four places and keeps the order on reload', () => {
    const places = [...bank.items.values()].map((i) => optionOrder(i, 'seed').indexOf(0));
    for (const place of [0, 1, 2, 3]) expect(places.filter((p) => p === place).length / places.length).toBeGreaterThan(0.15);
    const item = [...bank.items.values()][0];
    expect(optionOrder(item, 'seed')).toEqual(optionOrder(item, 'seed'));
    expect(isShownChoiceCorrect(item, 'seed', optionOrder(item, 'seed').indexOf(0))).toBe(true);
  });

  it('does not count answers that come after the clock, and does not restart the clock', () => {
    const state = openSection(startExam(bank, 'adaptive', 's', new Set()), T0);
    expect(openSection(state, T0 + 100_000)).toBe(state);
    expect(publicSection(bank, state, T0 + 100_000)!.secondsLeft).toBe(140);
    const given = Object.fromEntries(state.sections[0].itemIds.map((id) => [id, optionOrder(bank.items.get(id)!, 's').indexOf(0)]));
    const late = submitSection(bank, state, given, T0 + 240_000 + LATE_GRACE_MS + 1, new Set());
    expect(late.sections[0].late).toBe(true);
    expect(Object.values(late.sections[0].answers)).toEqual([null, null, null, null]);
    expect(submitSection(bank, state, given, T0 + 240_000 + LATE_GRACE_MS, new Set()).sections[0].late).toBe(false);
  });

  it('refuses a section that was never opened and ignores nonsense answers', () => {
    const state = startExam(bank, 'adaptive', 's', new Set());
    expect(() => submitSection(bank, state, {}, T0, new Set())).toThrow('never opened');
    const [id] = state.sections[0].itemIds;
    const next = submitSection(bank, openSection(state, T0), { [id]: 7, other: 1 }, T0 + 1, new Set());
    expect(next.sections[0].answers[id]).toBeNull();
    expect(next.sections[0].answers).not.toHaveProperty('other');
  });

  it('gives a range around a point, and the plain version only on the fixed test', () => {
    const good = examResult(bank, take('adaptive', (i) => i.level <= 4)).prediction;
    const weak = examResult(bank, take('adaptive', (i) => i.level <= 1)).prediction;
    expect(good.point).toBeGreaterThan(weak.point + 15);
    for (const p of [good, weak]) {
      expect(p.low).toBeLessThan(p.point);
      expect(p.high).toBeGreaterThan(p.point);
      expect(p.low).toBeGreaterThanOrEqual(50);
      expect(p.high).toBeLessThanOrEqual(150);
      expect(p.baseline).toBeNull();
    }
    const fixed = examResult(bank, take('fixed', (i) => i.type === 'sc'));
    expect([fixed.correct, fixed.total]).toEqual([12, 23]);
    expect(fixed.prediction.baseline).toBe(102);
  });

  it('bug check on invented students: the estimate follows the ability that made the answers', () => {
    const random = seededRandom('students');
    const errors: number[] = [];
    let inside = 0;
    for (let n = 0; n < 150; n++) {
      const ability = (random() - 0.5) * 4;
      const { thetaSd, theta } = examResult(bank, take('adaptive', (i) => random() < pCorrect(ability, i.a, i.b), `n${n}`)).prediction;
      errors.push(theta - ability);
      if (Math.abs(theta - ability) < 1.2816 * thetaSd) inside++;
    }
    expect(Math.abs(errors.reduce((a, b) => a + b, 0) / errors.length)).toBeLessThan(0.15);
    expect(inside / 150).toBeGreaterThan(0.65);
  });
});
