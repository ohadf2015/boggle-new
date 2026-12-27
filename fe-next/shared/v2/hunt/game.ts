/** The rules of Word Hunt. Three rounds, three secrets: dig with any word, watch what glows, and be the first to swipe the secret itself. */
import type { BlastDeps } from '../blast/game';
import { CELLS, joined, type Spot } from '../classic/board';
import { restoreFinal } from '../letters';
import type { Persona } from '../personas';
import { no, type Game, type Player, type Step, type Table } from '../rules';
import { DIG_MS, HUNT_MS, LAST_CALL_MS, potAt } from '../timing';
import type { Action, Award, PhaseView, Result } from '../types';
import { LENGTHS, secrets } from './secrets';
import { makeSite, type Site } from './site';
import type { Finder, HuntBest, HuntView } from './types';

const LONGEST = 9;
/** What one letter of the secret is worth when a word digs it up. */
const GLOW_POINTS = 4;
const FIRST_HINT_MS = 1200;
const HINT_AFTER_MS = 12_000;
/** Fireflies land on a letter for everybody at these moments, and always leave two to work out. */
const FLIES_MS = [14_000, 24_000, 34_000];
/** No bot names the secret before this. */
const BOT_HEADSTART_MS = 15_000;

interface Side {
  id: string;
  bot: Persona | null;
  /** This round. */
  dug: Set<number>;
  used: Set<string>;
  lastAt: number;
  nextAt: number;
  hint: number[] | null;
  /** The whole game. */
  words: number;
  finds: { round: number; ms: number }[];
  longest: (Spot & { round: number }) | null;
}

export class HuntGame implements Game {
  readonly rounds = 3;
  readonly countdownMs = 4600;
  readonly dropIn = true;
  /** One site per round played so far. */
  readonly sites: Site[] = [];
  private readonly sides = new Map<string, Side>();
  private finders: Finder[] = [];
  /** Places the fireflies sit on, in the order they come. */
  private swarm: number[] = [];
  private flies = 0;
  private ended: HuntView['finale'] = null;

  constructor(private readonly deps: BlastDeps, private readonly table: Table) {
    this.bury();
    for (const p of table.players()) this.joined(p);
  }

  get site(): Site {
    return this.sites[this.sites.length - 1];
  }

  /** The next secret goes into the ground. */
  private bury(): void {
    const { rng, lang } = this.table;
    const all = secrets(lang, LENGTHS[lang][this.sites.length]);
    this.sites.push(makeSite(this.deps.lexicon, all[Math.floor(rng() * all.length)], rng));
    this.finders = [];
    this.flies = 0;
    this.swarm = [...this.site.secret.path].map((i) => ({ i, at: rng() })).sort((a, b) => a.at - b.at).map((x) => x.i);
    for (const s of this.sides.values()) Object.assign(s, { dug: new Set(), used: new Set(), lastAt: 0, nextAt: 0, hint: null });
  }

  joined(p: Player): void {
    if (this.sides.has(p.id)) return;
    this.sides.set(p.id, { id: p.id, bot: p.bot, dug: new Set(this.swarm.slice(0, this.flies)), used: new Set(), lastAt: 0, nextAt: 0, hint: null, words: 0, finds: [], longest: null });
  }
  missing(p: Player, left: boolean, phase: PhaseView, now: number): void {
    if (left) this.sides.delete(p.id);
    if (phase.name === 'hunt') this.close(now);
  }

  next(after: PhaseView): Step | null {
    if (after.name === 'countdown') return { name: 'hunt', ms: HUNT_MS, round: 1 };
    if (after.name === 'hunt') return { name: 'dig', ms: DIG_MS, round: after.round };
    if (after.round >= this.rounds) return null;
    this.bury();
    return { name: 'hunt', ms: HUNT_MS, round: after.round + 1 };
  }

  /* ---------- time ---------- */

  tick(phase: PhaseView, now: number): void {
    if (phase.name !== 'hunt') return;
    const t = now - phase.startedAt;
    if (this.flies < FLIES_MS.length && t >= FLIES_MS[this.flies] && this.flies < this.swarm.length - 2) {
      const i = this.swarm[this.flies++];
      for (const s of this.sides.values()) this.show(s, [i]);
      this.table.touch();
    }
    for (const s of this.sides.values()) {
      if (this.has(s.id)) continue;
      if (s.bot) this.play(s, s.bot, t, now);
      else if (!s.hint && t >= s.nextAt && t - s.lastAt > (s.words ? HINT_AFTER_MS : FIRST_HINT_MS)) {
        s.nextAt = t + 1000;
        s.hint = this.open(s).find((w) => w.word.length === 4)?.path ?? this.open(s)[0]?.path ?? null;
        this.table.touch();
      }
    }
  }

  private has(id: string): boolean {
    return this.finders.some((f) => f.seat === id);
  }
  private open(s: Side): Spot[] {
    return this.site.words.filter((w) => !s.used.has(w.word));
  }
  private glowing(s: Side): number {
    return this.site.secret.path.filter((i) => s.dug.has(i)).length;
  }

  private play(s: Side, p: Persona, t: number, now: number): void {
    const { rng } = this.table;
    const pause = () => (4600 + p.pace * 110) * (0.6 + rng() * 0.9);
    if (!s.nextAt) s.nextAt = 1600 + pause() * 0.6;
    if (t < s.nextAt) return;
    s.nextAt = t + pause();
    const { secret } = this.site;
    const known = this.glowing(s) / secret.word.length;
    // With every letter in gold even a slow one reads it.
    const sees = known === 1 ? 0.7 : known < 0.5 ? 0 : (known - 0.35) * (0.2 + p.skill * 0.75);
    if (t > BOT_HEADSTART_MS && rng() < sees) return this.find(s, t, now);
    const most = 3 + (rng() < 0.4 + p.skill * 0.4 ? 1 : 0) + (rng() < p.skill * 0.35 ? 1 : 0);
    const words = this.open(s).filter((w) => w.word.length <= most);
    // A clever one digs where it has not been.
    const fresh = rng() < p.skill * 0.6 ? words.filter((w) => w.path.some((i) => !s.dug.has(i))) : words;
    const from = fresh.length ? fresh : words;
    const pick = from[Math.floor(rng() ** 1.4 * from.length)];
    if (pick) this.dig(s, pick, t);
  }

  /* ---------- words ---------- */

  act(p: Player, a: Action, phase: PhaseView, now: number): Result {
    if (phase.name !== 'hunt') return no('not-now');
    if (a.t !== 'feel' && a.t !== 'pop') return no('bad-request');
    const side = this.sides.get(p.id);
    if (!side || this.has(p.id)) return no('not-now');
    const path = a.ids;
    if (path.length > LONGEST || !joined(path)) return no('bad-request');
    const word = path.map((i) => this.site.letters[i]).join('');
    const known = word === this.site.secret.word || this.deps.lexicon.has(word) || this.deps.isWord(word, this.table.lang);
    if (a.t === 'feel') return { ok: true, word: word.length >= 3 && !side.used.has(word) && known };
    if (word.length < 3) return no('too-short');
    if (side.used.has(word)) return no('used');
    if (!known) return no('unknown');
    if (word === this.site.secret.word) this.find(side, now - phase.startedAt, now);
    else this.dig(side, { word, path }, now - phase.startedAt);
    return { ok: true };
  }

  /** Uncover places. Returns how many of them belong to the secret and are new. */
  private show(s: Side, places: readonly number[]): number {
    const hot = places.filter((i) => !s.dug.has(i) && this.site.secret.path.includes(i)).length;
    for (const i of places) s.dug.add(i);
    this.table.typing(s.id, this.glowing(s));
    return hot;
  }

  private dig(s: Side, { word, path }: Spot, t: number): void {
    const hot = this.show(s, path);
    const gain = word.length - 2 + hot * GLOW_POINTS;
    s.used.add(word);
    s.words++;
    s.lastAt = t;
    s.hint = null;
    if (word.length > (s.longest?.word.length ?? 0)) s.longest = { word, path, round: this.sites.length };
    this.score(s.id, gain);
    this.table.fx({ k: 'dig', id: s.id, n: word.length, hot, gain });
    this.table.touch();
  }

  private find(s: Side, t: number, now: number): void {
    const first = !this.finders.length;
    const pot = potAt(t);
    const gain = first ? pot : Math.round(pot / 2);
    this.finders.push({ seat: s.id, ms: t, gain });
    this.show(s, this.site.secret.path);
    s.finds.push({ round: this.sites.length, ms: t });
    s.hint = null;
    this.score(s.id, gain);
    this.table.fx({ k: 'treasure', id: s.id, gain, first });
    if (first) this.table.endBy(now + LAST_CALL_MS);
    this.close(now);
    this.table.touch();
  }

  /** Nobody is left to wait for. */
  private close(now: number): void {
    const looking = this.table.players().filter((p) => this.sides.has(p.id) && (p.bot || p.connected) && !this.has(p.id));
    if (this.finders.length && !looking.length) this.table.endBy(now + 900);
  }

  private score(id: string, n: number): void {
    const player = this.table.players().find((p) => p.id === id);
    if (player) player.score += n;
  }

  /* ---------- the end ---------- */

  finish(order: string[]): void {
    const here = [...this.sides.values()].filter((s) => order.includes(s.id));
    const awards: Award[] = [];
    const give = (kind: Award['kind'], value: (s: Side) => number, more: (s: Side) => Partial<Award>) => {
      const s = [...here].sort((a, b) => value(b) - value(a))[0];
      if (s && value(s) > 0) awards.push({ kind, seat: s.id, ...more(s) });
    };
    const fastest = (s: Side) => Math.min(...s.finds.map((f) => f.ms));
    give('finds', (s) => s.finds.length, (s) => ({ n: s.finds.length }));
    give('quick', (s) => (s.finds.length ? 1e6 - fastest(s) : 0), (s) => ({ n: Math.max(1, Math.round(fastest(s) / 1000)) }));
    give('longest', (s) => s.longest?.word.length ?? 0, (s) => ({ word: restoreFinal(s.longest!.word) }));
    give('busy', (s) => s.words, (s) => ({ n: s.words }));
    this.ended = { order, awards, best: Object.fromEntries(here.map((s) => [s.id, this.bestOf(s)])) };
  }

  private bestOf(s: Side): HuntBest {
    const top = [...s.finds].sort((a, b) => a.ms - b.ms)[0];
    const spot = top ? { ...this.sites[top.round - 1].secret, round: top.round } : s.longest;
    const missed = this.sites.find((_, i) => !s.finds.some((f) => f.round === i + 1));
    return {
      word: restoreFinal(spot?.word ?? ''), path: spot?.path ?? [], letters: spot ? this.sites[spot.round - 1].letters.join('') : '',
      ms: top?.ms ?? null, finds: s.finds.length, missed: restoreFinal(missed?.secret.word ?? ''),
    };
  }

  locked(id: string, { name }: PhaseView): boolean {
    return name === 'hunt' && this.has(id);
  }

  view(id: string, { name }: PhaseView): { hunt: HuntView } {
    const s = this.sides.get(id);
    const { letters, secret } = this.site;
    const covered = name === 'countdown';
    const open = name === 'dig';
    const spelled = restoreFinal(secret.word);
    const mine = this.finders.findIndex((f) => f.seat === id);
    return {
      hunt: {
        letters: covered ? '' : letters.join(''),
        dug: covered ? '' : Array.from({ length: CELLS }, (_, i) => (open || s?.dug.has(i) ? (secret.path.includes(i) ? 'h' : s?.dug.has(i) ? 'c' : '.') : '.')).join(''),
        // Nobody learns how long it is while the sand still covers it.
        slots: covered ? [] : secret.path.map((i, k) => (open || s?.dug.has(i) ? spelled[k] : '')),
        flies: name === 'hunt' ? this.swarm.slice(0, this.flies) : [],
        mine: mine < 0 ? null : { gain: this.finders[mine].gain, first: mine === 0 },
        first: this.finders[0]?.seat ?? null,
        words: s?.used.size ?? 0,
        hint: name === 'hunt' ? s?.hint ?? null : null,
        reveal: open ? { word: spelled, path: secret.path, finders: this.finders } : null,
        finale: name === 'finale' ? this.ended : null,
      },
    };
  }
}
