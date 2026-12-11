import { describe, it, expect } from 'vitest';
import { verdictLine, reactionAnchorX, readyRoster } from '../mpResultsLive';
import { NEXT_MODES } from '../MpNextModeCard';

describe('verdictLine (the one animated line above the podium)', () => {
  const base = { rank: 1, total: 4, score: 120, tied: false, allZero: false, calm: false, series: false, winnerName: 'Me', iWon: true };

  it('Given I won the round, Then it says I took it, with no place line', () => {
    expect(verdictLine(base)).toEqual({ key: 'mpUi.results.verdictYouWon', params: {}, tone: 'win', place: null });
  });

  it('Given I won the series final, Then it says I won the series', () => {
    expect(verdictLine({ ...base, series: true }).key).toBe('mpUi.results.headSeriesWon');
  });

  it('Given someone else won, Then it names the winner and adds my place', () => {
    const v = verdictLine({ ...base, iWon: false, rank: 3, winnerName: 'Maya' });
    expect(v).toEqual({
      key: 'mpUi.results.verdictTheyWon',
      params: { name: 'Maya' },
      tone: 'other',
      place: { key: 'mpUi.results.verdictYourPlace', params: { rank: 3, total: 4 } },
    });
  });

  it('Given someone else won the series, Then it names the series winner', () => {
    expect(verdictLine({ ...base, iWon: false, rank: 2, winnerName: 'Maya', series: true }).key).toBe('mpUi.results.verdictTheyWonSeries');
  });

  it('Given a shared first place that includes me, Then it reads tied for first', () => {
    expect(verdictLine({ ...base, tied: true }).key).toBe('mpUi.results.headTiedFirst');
  });

  it('Given nobody scored, Then it says so and names no winner', () => {
    expect(verdictLine({ ...base, allZero: true, iWon: false })).toEqual({ key: 'mpUi.results.headAllZero', params: {}, tone: 'neutral', place: null });
  });

  it('Given the teacher hid placings, Then the line is calm and says nothing about rank', () => {
    expect(verdictLine({ ...base, calm: true, iWon: false, rank: 3 })).toEqual({ key: 'mpUi.results.headCalm', params: {}, tone: 'neutral', place: null });
  });
});

describe('reactionAnchorX (a reaction rises from its sender on the podium)', () => {
  const podium = ['Gold', 'Silver', 'Bronze'];

  it('Given a full podium, Then 1st is centre, 2nd to the start side, 3rd to the end side', () => {
    expect(reactionAnchorX('Gold', podium, false)).toBe(50);
    expect(reactionAnchorX('Silver', podium, false)).toBeLessThan(50);
    expect(reactionAnchorX('Bronze', podium, false)).toBeGreaterThan(50);
  });

  it('Given a right-to-left page, Then the sides mirror', () => {
    expect(reactionAnchorX('Silver', podium, true)).toBeGreaterThan(50);
    expect(reactionAnchorX('Bronze', podium, true)).toBeLessThan(50);
  });

  it('Given a two-player podium, Then both columns stay inside the podium', () => {
    const x = reactionAnchorX('Silver', ['Gold', 'Silver'], false)!;
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(50);
  });

  it('Given a sender who is not on the podium, Then there is no anchor', () => {
    expect(reactionAnchorX('Someone', podium, false)).toBeNull();
  });
});

describe('readyRoster (who is in for the next round, live)', () => {
  it('Given players, Then the host is left out, bots are always in, and the rest follow the ready list', () => {
    const roster = readyRoster(
      [
        { username: 'Host', isHost: true },
        { username: 'Bot', isBot: true },
        { username: 'Maya' },
        { username: 'Me' },
      ],
      ['Maya'],
      'Me',
    );
    expect(roster.players.map((p) => [p.username, p.ready, p.isMe])).toEqual([
      ['Bot', true, false],
      ['Maya', true, false],
      ['Me', false, true],
    ]);
    expect(roster.ready).toBe(2);
    expect(roster.total).toBe(3);
  });
});

describe('NEXT_MODES (the next-mode picker)', () => {
  it('offers exactly classic, word hunt, wheel rush and blast — no surprise mode, no word tower', () => {
    expect(NEXT_MODES).toEqual(['classic', 'word-hunt', 'wheel-rush', 'blast']);
  });
});

describe('the new results copy is in every locale', () => {
  it.each(['en', 'he', 'sv', 'ja', 'es', 'ru'])('%s has the verdict and ready strings', async (loc) => {
    const mod = (await import(`@/translations/${loc}.js`)) as Record<string, { mpUi: { results: Record<string, string> } }>;
    const r = mod[loc].mpUi.results;
    for (const k of ['verdictYouWon', 'verdictTheyWon', 'verdictTheyWonSeries', 'verdictYourPlace', 'playerReady', 'playerWaiting']) {
      expect(r[k], `${loc}.${k}`).toBeTruthy();
    }
    expect(r.verdictTheyWon).toContain('{name}');
    expect(r.verdictYourPlace).toContain('{rank}');
  });
});
