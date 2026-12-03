import { describe, it, expect } from 'vitest';
import { answerWord, build, callWave, createGame, hone, sell, step, upgrade, DT } from '../engine';
import { PADS } from '../map';
import { SCORE, TIERS, defeatAdvice, scoreRun, tierOf, weakestLine } from '../score';
import type { TdState } from '../types';
import { naive, simulate, strategic, type Policy } from './policies';

const ended = (patch: (s: TdState) => void) => {
  const s = createGame({ seed: 4, words: 8 });
  s.phase = 'lost';
  s.wave = 8;
  s.lives = 0;
  s.stats.kills = 120;
  s.stats.hpKilled = 30_000;
  s.stats.spent = 3000;
  patch(s);
  return s;
};

describe('run score', () => {
  it('Given a run that never started, then it scores zero points without NaN', () => {
    const s = createGame({ seed: 1 });
    s.phase = 'lost';
    const r = scoreRun(s);
    expect(r.total).toBe(0);
    expect(r.lines.every((l) => Number.isFinite(l.points))).toBe(true);
  });

  it('Given a lost run, then it still scores the waves it cleared', () => {
    const r = scoreRun(ended(() => {}));
    expect(r.lines.find((l) => l.id === 'waves')!.points).toBe(7 * SCORE.perWave);
    expect(r.total).toBeGreaterThan(0);
  });

  it('Given the same run won instead of lost, then it scores more', () => {
    const lost = scoreRun(ended(() => {}));
    const won = scoreRun(ended((s) => {
      s.phase = 'won';
      s.wave = 15;
      s.lives = 12;
    }));
    expect(won.total).toBeGreaterThan(lost.total);
  });

  it('Given gold left idle at wave starts, then the run scores less than one that spent it', () => {
    const spender = scoreRun(ended(() => {}));
    const hoarder = scoreRun(ended((s) => (s.stats.idleGold = 4000)));
    expect(hoarder.total).toBeLessThan(spender.total);
  });

  it('Given a huge idle hoard, then the idle line is capped so a won run is not wiped out', () => {
    const idle = (n: number) => scoreRun(ended((s) => (s.stats.idleGold = n))).lines.find((l) => l.id === 'idle')!.points;
    expect(idle(20_000)).toBe(-SCORE.idleCap);
    expect(idle(2000)).toBeGreaterThan(-SCORE.idleCap);
  });

  it('Given gold lost to selling and rebuilding, then the same kills score less value per gold', () => {
    const clean = scoreRun(ended(() => {}));
    const churn = scoreRun(ended((s) => {
      s.stats.spent = 5000;
      s.stats.refunded = 1400;
    }));
    const eff = (r: typeof clean) => r.lines.find((l) => l.id === 'efficiency')!.points;
    expect(eff(churn)).toBeLessThan(eff(clean));
  });

  it('Given right and wrong rune strikes, then knowing the words pays and guessing costs', () => {
    const lesson = (right: number, wrong: number) =>
      scoreRun(ended((s) => {
        s.stats.strikesRight = right;
        s.stats.strikesWrong = wrong;
      })).lines.find((l) => l.id === 'lesson')!.points;
    expect(lesson(3, 0)).toBeGreaterThan(lesson(0, 0));
    expect(lesson(3, 3)).toBeLessThan(lesson(3, 0));
    expect(lesson(0, 5)).toBe(0);
  });

  it('Given the tiers, then they climb and every score maps to exactly one', () => {
    expect(TIERS.length).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < TIERS.length; i++) expect(TIERS[i]!.min).toBeGreaterThan(TIERS[i - 1]!.min);
    expect(tierOf(0).id).toBe(TIERS[0]!.id);
    expect(tierOf(1e9).id).toBe(TIERS[TIERS.length - 1]!.id);
  });
});

/** Strategic play, then every spare coin into hones, selling and rebuilding a tower each wave. */
const farmer = (): Policy => {
  const base = strategic({ lesson: true });
  let lastWave = 0;
  return (s) => {
    base(s);
    for (const p of PADS) while (hone(s, p.id));
    if (s.wave !== lastWave && s.wave > 4) {
      lastWave = s.wave;
      const t = s.towers[2];
      if (t && sell(s, 2)) {
        build(s, 2, 'arrow');
        upgrade(s, 2);
      }
    }
  };
};

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);
const runs = (make: () => Policy) => SEEDS.map((seed) => scoreRun(simulate(make(), createGame({ seed, words: 8 }))));
const scores = (make: () => Policy) => runs(make).map((r) => r.total);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('score separates play quality (12 seeds)', () => {
  it(
    'Given naive, lesson-blind, strategic and farming players, then better play scores clearly higher and farming the sink does not pay',
    () => {
      const strat = runs(() => strategic({ lesson: true }));
      const farm = runs(farmer);
      const r = {
        naive: scores(() => naive()),
        blind: scores(() => strategic({ lesson: false })),
        strategic: strat.map((x) => x.total),
        farmer: farm.map((x) => x.total),
      };
      const m = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(mean(v))]));
      const range = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [Math.min(...v), Math.max(...v)]]));
      console.info('td score means', JSON.stringify(m), 'ranges', JSON.stringify(range));
      expect(m.strategic!).toBeGreaterThan(m.blind! * 1.15);
      expect(m.blind!).toBeGreaterThan(m.naive! * 1.3);
      // the sink buys power, never points: where both runs end the same way, churning and over-honing earn no more value per gold
      const eff = (x: (typeof strat)[number]) => x.lines.find((l) => l.id === 'efficiency')!.points;
      const same = SEEDS.map((_, i) => i).filter((i) => strat[i]!.won === farm[i]!.won && strat[i]!.waves === farm[i]!.waves);
      expect(same.length).toBeGreaterThan(SEEDS.length / 2);
      expect(mean(same.map((i) => eff(farm[i]!)))).toBeLessThan(mean(same.map((i) => eff(strat[i]!))));
      expect(m.farmer!).toBeLessThan(m.strategic! * 1.15);
    },
    240_000,
  );

  it('Given a few seconds of idle play, then score stats stay consistent with gold flow', () => {
    const s = createGame({ seed: 2, words: 8 });
    build(s, 0, 'arrow');
    callWave(s);
    for (let i = 0; i < 40 / DT; i++) step(s);
    expect(s.stats.spent).toBeGreaterThanOrEqual(70);
    expect(s.stats.kills).toBeGreaterThan(0);
    expect(s.stats.hpKilled).toBeGreaterThan(0);
  });
});

describe('strike tallies', () => {
  it('Given a full meter, when the strike is answered wrong, then a miss is emitted and counted; a right one is counted too', () => {
    const s = createGame({ seed: 3, words: 8 });
    s.phase = 'wave';
    s.meter = s.meterMax;
    const events: import('../types').TdEvent[] = [];
    expect(answerWord(s, false, 0, events)).toBe(true);
    expect(events.some((e) => e.type === 'strikeMiss')).toBe(true);
    expect(s.stats.strikesWrong).toBe(1);
    s.meter = s.meterMax;
    s.meterLockedFor = 0;
    answerWord(s, true, 0, []);
    expect(s.stats.strikesRight).toBe(1);
  });
});

describe('defeat advice', () => {
  const lost = (patch: (s: TdState) => void) => {
    const s = createGame({ seed: 4, words: 8 });
    s.wave = 5;
    patch(s);
    s.phase = 'lost';
    return defeatAdvice(s);
  };

  it('Given a boss reached the castle, then the reason names that boss', () => {
    expect(lost((s) => (s.stats.breach = 'golem')).reason).toEqual({ kind: 'boss', boss: 'golem' });
  });

  it('Given the lives ran out to small enemies, then the reason says so', () => {
    expect(lost(() => {}).reason).toEqual({ kind: 'leaks' });
  });

  it('Given gold piled up unspent, then the tip is to spend it', () => {
    expect(lost((s) => (s.stats.idleGold = 2000)).tip).toBe('spend');
  });

  it('Given towers never upgraded, then the tip is to upgrade', () => {
    expect(lost((s) => {
      build(s, 0, 'arrow');
      build(s, 3, 'arrow');
    }).tip).toBe('upgrade');
  });

  it('Given the tunnel open and nothing covering it, then the tip is the tunnel', () => {
    expect(lost((s) => {
      s.shortcut = true;
      s.gold = 9999;
      build(s, 0, 'arrow');
      upgrade(s, 0);
    }).tip).toBe('tunnel');
  });

  it('Given a lesson run where no ward was ever broken, then the tip is the runes', () => {
    expect(lost((s) => {
      s.gold = 9999;
      build(s, 0, 'arrow');
      upgrade(s, 0);
    }).tip).toBe('runes');
  });
});

describe('what to improve', () => {
  it('Given a won run that skipped the lesson, then the lesson is what to improve', () => {
    const s = createGame({ seed: 4, words: 8 });
    s.phase = 'won';
    s.wave = 15;
    s.lives = 20;
    s.stats.hpKilled = 100_000;
    s.stats.spent = 4000;
    s.stats.combos = ['drill', 'rally', 'spotter', 'storm', 'shatter'];
    s.stats.earlyGold = 600;
    expect(weakestLine(scoreRun(s))).toBe('lesson');
  });

  it('Given idle gold dragged the score down most, then idle is what to improve', () => {
    const s = createGame({ seed: 4, words: 8 });
    s.phase = 'won';
    s.wave = 15;
    s.stats.strikesRight = 8;
    s.stats.wardBreaks = 100;
    s.stats.hpKilled = 100_000;
    s.stats.spent = 4000;
    s.stats.combos = ['drill', 'rally', 'spotter', 'storm', 'shatter'];
    s.stats.idleGold = 20_000;
    expect(weakestLine(scoreRun(s))).toBe('idle');
  });
});
