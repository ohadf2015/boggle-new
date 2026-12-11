import { buildTodayPlan } from '../todayPlan';

describe('buildTodayPlan', () => {
  it('points at Word Wheel first on a fresh day', () => {
    const plan = buildTodayPlan({}, 'he');
    expect(plan.next?.id).toBe('word-wheel');
    expect(plan.next?.href).toBe('/he/daily/word-wheel');
    expect(plan.next?.minutes).toBe(2);
    expect(plan.requiredDone).toBe(0);
    expect(plan.requiredTotal).toBe(2);
  });

  it('moves on to Word Hunt once Word Wheel is played', () => {
    const plan = buildTodayPlan({ 'word-wheel': true }, 'en');
    expect(plan.next?.id).toBe('word-hunt');
    expect(plan.requiredDone).toBe(1);
  });

  it('has no next game once both required games are done, bonuses or not', () => {
    const plan = buildTodayPlan({ 'word-wheel': true, 'word-hunt': true }, 'en');
    expect(plan.next).toBeNull();
    expect(plan.requiredDone).toBe(2);
    expect(plan.steps.filter((s) => s.optional).every((s) => !s.done)).toBe(true);
  });

  it('lists the daily challenge games only: never Word Tower', () => {
    const plan = buildTodayPlan({}, 'en');
    expect(plan.steps.map((s) => s.id)).toEqual(['word-wheel', 'word-hunt', 'connections']);
    expect(plan.steps.some((s) => s.href.includes('word-tower'))).toBe(false);
  });
});
