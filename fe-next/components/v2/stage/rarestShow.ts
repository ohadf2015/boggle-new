/** Rarest Word on the stage: the row on the cake, the crowd of 1,000, the falls, and score pillars between rounds. */
import type { Beat, Reveal } from '@/shared/v2/rarest/types';
import type { PhaseName, RoomView } from '@/shared/v2/types';
import { sfx } from '../sound';
import type { Character } from './character';
import { CrowdStand } from './crowd';
import type { Island } from './island';
import { PARTY, SKINS, ease, lerp, rand } from './kit';
import type { Risers } from './risers';
import { lineUp, pillarX, shotFor, type Shot } from './shots';
import type { Backstage, Show } from './show';

/** The stand waits under the cake and rises when a game starts. */
const STAND_UP = -0.9;
const STAND_DOWN = -24;

export class RarestShow implements Show {
  private readonly crowd: CrowdStand;
  private winner: number | null = null;
  private winnerSeats: string[] = [];
  private up = false;
  private view: RoomView | null = null;

  constructor(private readonly on: Backstage, private readonly island: Island, private readonly risers: Risers, private readonly home: (id: string, x: number, z: number, quick: boolean) => void) {
    this.crowd = new CrowdStand(on.kit);
    this.crowd.root.position.set(0, STAND_DOWN, -6.4);
    on.scene.add(this.crowd.root);
    this.resize();
  }

  resize(): void {
    this.crowd.layout(this.on.camera.aspect);
  }

  private playing() {
    return this.view!.seats.filter((s) => !s.waiting);
  }

  enter(view: RoomView, _before: PhaseName | null, _elapsed: number, quick: boolean): void {
    this.view = view;
    this.winner = null;
    this.winnerSeats = [];
    this.up = true;
    this.crowd.setHype(0.3);
    const { people } = this.on;
    switch (view.phase.name) {
      case 'countdown':
        this.crowd.fill(quick);
        this.island.light(5);
        this.takeLine(quick);
        break;
      case 'clue':
      case 'answer':
        if (this.crowd.count < 1000) this.crowd.fill(quick);
        this.island.light(6 - view.phase.round);
        this.takeLine(quick);
        break;
      case 'reveal':
        this.crowd.setHype(0.75);
        if (quick) {
          this.crowd.fill(true);
          this.takeLine(true);
        }
        this.playing().forEach((s) => people.get(s.id)?.mood('oh'));
        // No word, no place in the show.
        view.rarest?.reveal?.rows.filter((r) => !r.word).forEach((r) => people.get(r.seat)?.fall());
        break;
      case 'standings':
        this.island.light(5 - view.phase.round, this.on.bits);
        this.crowd.fill(quick);
        break;
      case 'finale':
        this.crowd.fill(quick);
        this.crowd.setHype(1);
        break;
      default:
    }
    this.sync(view);
  }

  sync(view: RoomView): void {
    this.view = view;
    if (view.phase.name === 'standings') this.raisePillars();
  }

  private takeLine(quick: boolean): void {
    const line = this.playing();
    line.forEach((s, i) => {
      const p = lineUp(line.length, i);
      if (!p.up) this.home(s.id, p.x, p.z, quick);
      else if (this.risers.raise(s.id, '#ffc27a', p, p.up, 1.3, quick)) this.on.people.get(s.id)?.dropIn(p.x, p.z);
    });
    this.view!.seats.filter((s) => s.waiting).forEach((s, i) => this.home(s.id, 4.2, 0.6 - i * 1.3, quick));
  }

  private raisePillars(): void {
    const list = [...this.playing()].sort((a, b) => b.score - a.score);
    const most = Math.max(1, list[0]?.score ?? 1);
    list.forEach((s, i) => {
      const x = pillarX(list.length, i);
      if (this.risers.raise(s.id, SKINS[s.look.color], { x, z: 1.5 }, 0.25 + (s.score / most) * 3.1)) this.on.people.get(s.id)?.dropIn(x, 1.5);
    });
    this.view!.seats.filter((s) => s.waiting).forEach((s, i) => this.home(s.id, 4.3, -1 - i * 1.3, false));
  }

  /** One beat of the reveal. `late` when we joined halfway: jump there without the drama. */
  beat(b: Beat, reveal: Reveal, late: boolean): void {
    const { people, bits } = this.on;
    this.crowd.leaveUntil(b.left, late);
    if (b.k === 'call' || b.k === 'drain') {
      if (!late) this.on.shake(Math.min(0.5, 0.12 + b.n / 500));
      return;
    }
    if (b.k === 'out') {
      if (b.seats.length > 1 && !late) return this.snap(b.seats);
      for (const id of b.seats) {
        const c = people.get(id);
        if (!c) continue;
        if (!late) bits.burst({ ...c.root.position, y: 0.4 }, '#ffffff', 16, 4);
        c.fall();
      }
      if (!late) this.on.shake(0.6);
      return;
    }
    this.winnerSeats = b.seats;
    const xs = b.seats.map((id) => people.get(id)?.root.position.x ?? 0);
    this.winner = xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length);
    this.crowd.setHype(1);
    for (const id of b.seats) {
      const c = people.get(id);
      if (!c) continue;
      c.mood('joy');
      c.dancing = true;
      if (!late) bits.burst({ ...c.root.position, y: 2 }, PARTY, 60, 7, -6, 1.8);
    }
    if (!late) this.on.shake(reveal.rows.some((r) => r.best) ? 0.8 : 0.4);
  }

  /** The same word twice: they stare at each other, then go down together. */
  private snap(seats: readonly string[]): void {
    const all = seats.flatMap((id) => this.on.people.get(id) ?? []);
    const mid = all.reduce((a, c) => a + c.root.position.x, 0) / Math.max(1, all.length);
    for (const c of all) {
      c.facing = c.root.position.x < mid ? 1.15 : -1.15;
      c.emote('wow');
      this.on.bits.burst({ x: (c.root.position.x + mid) / 2, y: 2.1, z: c.root.position.z }, ['#fff000', '#ff5cab'], 18, 4);
    }
    sfx.lock();
    this.on.shake(0.4);
    this.pair = { all, left: 0.75 };
  }
  private pair: { all: Character[]; left: number } | null = null;

  tick(dt: number, t: number): void {
    if (this.pair && (this.pair.left -= dt) <= 0) {
      for (const c of this.pair.all) c.fall();
      this.pair = null;
      this.on.shake(0.6);
    }
    if (this.winnerSeats.length && Math.random() < dt * (this.on.quiet ? 1 : 6)) {
      this.on.bits.burst({ x: rand(-3, 3), y: rand(4, 6), z: rand(0, 2) }, PARTY, 6, 2, -3, 2);
    }
    const stand = this.crowd.root.position;
    stand.y = lerp(stand.y, this.up ? STAND_UP : STAND_DOWN, ease(this.up ? 3.2 : 1.5, dt));
    // A thousand people below the edge of the screen still cost half of every frame.
    this.crowd.root.visible = this.up || stand.y > STAND_DOWN + 0.05;
    this.crowd.tick(t);
  }

  shot(view: RoomView, podium: boolean): Shot {
    const shot = shotFor(view, this.crowd.size, { winner: this.winner, podium });
    if (view.phase.name !== 'reveal') return shot;
    // The big count reads fine over the crowd, so there the picture may run up behind it.
    return this.winner === null ? { ...shot, maxTop: 76 } : { ...shot, rate: 4.5 };
  }

  leave(): void {
    this.pair = null;
    this.up = false;
    this.winner = null;
    this.winnerSeats = [];
    this.crowd.clear();
  }

  dispose(): void {
    this.crowd.dispose();
  }
}
