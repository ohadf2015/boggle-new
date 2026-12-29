import { describe, it, expect } from 'vitest';
import { hostResultsLayout } from '../hostResultsLayout';
import { roundOutcome } from '@/components/education/results/roundOutcome';

const podium = (...scores: number[]) => scores.map((score, i) => ({ username: `S${i}`, score, rank: i + 1 }));
const layout = (scores: number[], over: Partial<Parameters<typeof hostResultsLayout>[0]> = {}) =>
  hostResultsLayout({ podium: podium(...scores), outcome: roundOutcome(podium(...scores)), bossStatus: undefined, phone: false, practiceLeads: false, ...over });

describe('hostResultsLayout', () => {
  it('Given a scored round on the wall, Then the podium stands with the class numbers under it', () => {
    expect(layout([30, 10])).toMatchObject({ showPodium: true, showEmpty: false, hasStage: true, numbersUnderWinner: true });
  });

  it('Given nobody played, Then the empty card takes the stage', () => {
    expect(layout([])).toMatchObject({ showPodium: false, showEmpty: true, hasStage: true, numbersUnderWinner: false });
  });

  it('Given a finished boss fight with no points, Then the boss card is the story and there is no stage', () => {
    expect(layout([0, 0], { bossStatus: 'defeated' })).toMatchObject({ bossOver: true, showPodium: false, hasStage: false });
    expect(layout([], { bossStatus: 'escaped' })).toMatchObject({ showEmpty: false, hasStage: false });
  });

  it('Given a boss fight still running, Then nothing changes for the podium', () => {
    expect(layout([0, 0], { bossStatus: 'fighting' })).toMatchObject({ bossOver: false, showPodium: true });
  });

  it('Given missed words to practice, Then the side column fills only on a plain wall', () => {
    expect(layout([30], { practiceLeads: true }).fillSide).toBe(true);
    expect(layout([30], { practiceLeads: true, phone: true }).fillSide).toBe(false);
    expect(layout([30], { practiceLeads: true, bossStatus: 'defeated' }).fillSide).toBe(false);
  });

  it('Given less free height, Then the podium gets narrower', () => {
    const widths = [layout([30]), layout([30], { phone: true }), layout([30], { bossStatus: 'defeated' })].map((l) => l.podiumWidth);
    expect(new Set(widths).size).toBe(3);
  });
});
