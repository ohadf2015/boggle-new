/** Rarest Word at a table: which step comes when, what bots type, and when a round may end early. */
import { ANSWER_MS } from '../timing';
import { no, type Game, type Player, type Step, type Table } from '../rules';
import type { Action, PhaseView, Result } from '../types';
import { planBot, type BotPlan } from './bots';
import { CLUE_MS, ROUNDS, RarestGame, STANDINGS_MS, type RarestDeps } from './game';

/** All answers in: a breath before the reveal. */
const HURRY_MS = 900;
const REVEAL_TAIL_MS = 1600;

export class RarestFlow implements Game {
  readonly rounds = ROUNDS;
  readonly countdownMs = 3200;
  readonly dropIn = false;
  private readonly game: RarestGame;
  private readonly plans = new Map<string, BotPlan>();

  constructor(private readonly deps: RarestDeps, private readonly table: Table, recent: ReadonlySet<string>) {
    this.game = new RarestGame(deps, recent);
  }

  get clueIds(): Set<string> {
    return new Set(this.game.rounds.map((c) => c.id));
  }

  next(after: PhaseView, now: number): Step | null {
    const { game, table } = this;
    switch (after.name) {
      case 'countdown':
      case 'standings':
        game.nextRound();
        this.plans.clear();
        return { name: 'clue', ms: CLUE_MS, round: after.name === 'countdown' ? 1 : after.round + 1 };
      case 'clue':
        for (const p of table.players()) if (p.bot) this.plans.set(p.id, planBot(p.bot, game.roundCrowd, ANSWER_MS, this.deps.rng));
        return { name: 'answer', ms: ANSWER_MS, round: after.round };
      case 'answer': {
        const players = table.players();
        const reveal = game.closeRound(players.map((p) => p.id), new Set(players.filter((p) => !p.bot).map((p) => p.id)));
        for (const row of reveal.rows) {
          const p = players.find((x) => x.id === row.seat);
          if (p) p.score += row.points;
        }
        game.noteRanks([...players].sort((a, b) => b.score - a.score).map((p) => p.id));
        return { name: 'reveal', ms: reveal.length + REVEAL_TAIL_MS, round: after.round };
      }
      case 'reveal':
        return game.isLastRound ? null : { name: 'standings', ms: STANDINGS_MS, round: after.round };
      default:
        return null;
    }
  }

  act(p: Player, a: Action, phase: PhaseView, now: number): Result {
    if (phase.name !== 'answer') return no('not-now');
    if (a.t === 'typing') {
      if (this.game.hasAnswered(p.id)) return no('not-now');
      this.table.typing(p.id, Math.max(0, Math.min(20, Math.round(a.n))));
      return { ok: true };
    }
    if (a.t !== 'answer') return no('bad-request');
    const verdict = this.game.answer(p.id, a.word, now - phase.startedAt);
    if (!verdict.ok) return verdict;
    this.table.typing(p.id, Math.min(20, a.word.length));
    this.table.touch();
    this.hurry(now);
    return { ok: true };
  }

  tick(phase: PhaseView, now: number): void {
    if (phase.name !== 'answer') return;
    const t = now - phase.startedAt;
    for (const p of this.table.players()) {
      const plan = p.bot && this.plans.get(p.id);
      if (!plan || this.game.hasAnswered(p.id)) continue;
      const typed = plan.typing.filter((e) => e.at <= t);
      if (typed.length) this.table.typing(p.id, typed[typed.length - 1].n);
      if (t >= plan.lockAt && this.game.answer(p.id, plan.word, plan.lockAt).ok) {
        this.table.typing(p.id, plan.word.length);
        this.table.touch();
        this.hurry(now);
      }
    }
  }

  missing(_p: Player, _left: boolean, phase: PhaseView, now: number): void {
    if (phase.name === 'answer') this.hurry(now);
  }

  /** Everybody who can answer has: do not make them watch the clock. */
  private hurry(now: number): void {
    const open = this.table.players().some((p) => !this.game.hasAnswered(p.id) && (p.bot ? !!this.plans.get(p.id)?.word : p.connected));
    if (!open) this.table.endBy(now + HURRY_MS);
  }

  locked(id: string, phase: PhaseView): boolean {
    return phase.name === 'answer' && this.game.hasAnswered(id);
  }

  finish(order: string[]): void {
    this.game.finish(order);
  }

  view(id: string, { name }: PhaseView): { rarest?: ReturnType<RarestGame['view']> } {
    return name === 'clue' || name === 'answer' || name === 'reveal' || name === 'standings' || name === 'finale' ? { rarest: this.game.view(id, name) } : {};
  }
}
