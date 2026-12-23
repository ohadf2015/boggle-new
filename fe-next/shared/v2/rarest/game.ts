import type { Award, Refusal, V2Lang } from '../types';
import type { IsWord } from '../letters';
import { crowdFor, type AnswerTally, type Crowd } from './crowd';
import { buildReveal } from './reveal';
import { judge, spelled } from './words';
import type { ClueData, Finale, RarestView, Reveal } from './types';

export const ROUNDS = 5;
export const CLUE_MS = 3400;
export const STANDINGS_MS = 5200;

export interface RarestDeps {
  lang: V2Lang;
  clues: ClueData[];
  tally: AnswerTally;
  isWord: IsWord;
  rng: () => number;
}

interface Said {
  word: string;
  /** ms into the round. */
  at: number;
}

/** The rules of one game of Rarest Word. It knows seats only by id and holds no clock. */
export class RarestGame {
  readonly rounds: ClueData[];
  private round = -1;
  private crowd!: Crowd;
  private said = new Map<string, Said>();
  private reveal: Reveal | null = null;
  private finale: Finale | null = null;
  private readonly best = new Map<string, { word: string; n: number; clue: string }>();
  private readonly snaps: { seat: string; with: string; word: string }[] = [];
  private readonly commonest = new Map<string, { word: string; n: number }>();
  private readonly speed = new Map<string, number[]>();
  private readonly rankAt: Map<string, number>[] = [];

  constructor(private readonly deps: RarestDeps, recent: ReadonlySet<string> = new Set()) {
    this.rounds = pickClues(deps.clues, recent, deps.rng);
  }

  get clue(): ClueData {
    return this.rounds[this.round];
  }
  get double(): boolean {
    return this.round === ROUNDS - 1;
  }
  get roundCrowd(): Crowd {
    return this.crowd;
  }
  get isLastRound(): boolean {
    return this.round >= ROUNDS - 1;
  }

  nextRound(): void {
    this.round++;
    this.said.clear();
    this.reveal = null;
    this.crowd = crowdFor(this.clue, this.deps.tally.get(this.key()));
  }

  hasAnswered(seat: string): boolean {
    return this.said.has(seat);
  }

  answer(seat: string, raw: string, at: number): { ok: true } | { ok: false; why: Refusal } {
    if (this.said.has(seat)) return { ok: false, why: 'locked' };
    const verdict = judge(raw, this.clue, this.deps.lang, this.deps.isWord);
    if (!verdict.ok) return verdict;
    this.said.set(seat, { word: verdict.word, at });
    return { ok: true };
  }

  /** Close the round. `real` are the seats of real people: only their words join the tally. */
  closeRound(playing: string[], real: ReadonlySet<string>): Reveal {
    const answers = playing.map((seat) => ({ seat, word: this.said.get(seat)?.word ?? '' }));
    this.reveal = buildReveal(this.clue, this.crowd, answers, this.double);
    for (const row of this.reveal.rows) {
      const said = this.said.get(row.seat);
      if (!said) continue;
      const best = this.best.get(row.seat);
      if (!best || row.n < best.n) this.best.set(row.seat, { word: row.word, n: row.n, clue: this.clue.text });
      const common = this.commonest.get(row.seat);
      if (!common || row.n > common.n) this.commonest.set(row.seat, { word: row.word, n: row.n });
      this.speed.set(row.seat, [...(this.speed.get(row.seat) ?? []), said.at]);
      if (row.snap) {
        const other = this.reveal.rows.find((r) => r.seat !== row.seat && r.word === row.word);
        if (other) this.snaps.push({ seat: row.seat, with: other.seat, word: row.word });
      }
      if (real.has(row.seat)) this.deps.tally.add(this.key(), said.word);
    }
    return this.reveal;
  }

  noteRanks(order: string[]): void {
    this.rankAt.push(new Map(order.map((id, i) => [id, i])));
  }

  finish(order: string[]): Finale {
    const here = new Set(order);
    this.finale = { order, awards: this.awards(order, here), best: Object.fromEntries([...this.best].filter(([id]) => here.has(id))) };
    return this.finale;
  }

  private awards(order: string[], here: ReadonlySet<string>): Award[] {
    const out: Award[] = [];
    const rare = [...this.best].filter(([id]) => here.has(id)).sort((a, b) => a[1].n - b[1].n)[0];
    if (rare) out.push({ kind: 'rarest', seat: rare[0], word: rare[1].word, n: rare[1].n });
    const snap = this.snaps.find((s) => here.has(s.seat) && here.has(s.with));
    if (snap) out.push({ kind: 'snap', ...snap });
    const common = [...this.commonest].filter(([id]) => here.has(id)).sort((a, b) => b[1].n - a[1].n)[0];
    if (common && common[1].n >= 25) out.push({ kind: 'crowd', seat: common[0], word: common[1].word, n: common[1].n });
    const first = this.rankAt[0];
    if (first) {
      const climb = order.map((id, i) => ({ id, up: (first.get(id) ?? i) - i })).sort((a, b) => b.up - a.up)[0];
      if (climb && climb.up >= 2) out.push({ kind: 'climber', seat: climb.id, n: climb.up });
    }
    const fast = [...this.speed]
      .filter(([id, t]) => here.has(id) && t.length >= 3)
      .map(([id, t]) => ({ id, avg: t.reduce((a, b) => a + b, 0) / t.length }))
      .sort((a, b) => a.avg - b.avg)[0];
    if (fast && out.length < 4) out.push({ kind: 'quick', seat: fast.id, n: Math.max(1, Math.round(fast.avg / 1000)) });
    return out;
  }

  /** What one seat may know. Other people's answers stay hidden until the reveal. */
  view(seat: string, show: 'clue' | 'answer' | 'reveal' | 'standings' | 'finale'): RarestView {
    const mine = this.said.get(seat)?.word;
    return {
      clue: { id: this.clue.id, text: this.clue.text },
      double: this.double,
      mine: mine ? spelled(mine, this.clue) : null,
      reveal: show === 'reveal' || show === 'standings' ? this.reveal : null,
      finale: show === 'finale' ? this.finale : null,
    };
  }

  private key(): string {
    return `${this.deps.lang}:${this.clue.id}`;
  }
}

/** Five clues: mostly "name a thing", because everybody has an answer, with letter clues between. */
export function pickClues(clues: ClueData[], recent: ReadonlySet<string>, rng: () => number): ClueData[] {
  const shuffled = (list: ClueData[]) =>
    list
      .map((c) => ({ c, r: rng() + (recent.has(c.id) ? 1 : 0) }))
      .sort((a, b) => a.r - b.r)
      .map((e) => e.c);
  const lists = shuffled(clues.filter((c) => c.kind === 'list'));
  const rules = shuffled(clues.filter((c) => c.kind === 'rule'));
  const pattern: ('list' | 'rule')[] = ['list', 'rule', 'list', 'rule', 'list'];
  return pattern.map((kind) => (kind === 'list' ? lists.shift() ?? rules.shift() : rules.shift() ?? lists.shift())).filter((c): c is ClueData => !!c);
}

