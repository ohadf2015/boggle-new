/** Word Hunt on the stage: a crate of sand on a beach at night, with one word buried in it. */
import * as THREE from 'three';
import { SIDE } from '@/shared/v2/classic/board';
import type { Fx, PhaseName, RoomView } from '@/shared/v2/types';
import { buzz, sfx } from '../../sound';
import { AT, BoardShow, HALF, IDS, LEAN, STEP } from '../boardShow';
import { PARTY, SKINS } from '../kit';
import type { Risers } from '../risers';
import type { Backstage } from '../show';
import { SKY, finaleShot, type Shot } from '../shots';
import type { SwipeHooks } from '../tower/Swipe';
import { Chest } from './Chest';
import { Stones } from './Stones';

/** Seconds between two letters when the secret is read out, and when the chest comes. */
const SPELL_S = 0.12;
const CHEST_S = 1.5;

export class HuntShow extends BoardShow<Stones> {
  private readonly chest: Chest;
  /** When the look at the secret began, on the stage's own clock. */
  private began = 0;
  private spelled = 0;
  private scratched = 0;

  constructor(on: Backstage, risers: Risers, hooks: SwipeHooks, halo: THREE.Texture) {
    super(on, risers, hooks, new Stones(on.kit, on.bits, halo, {
      show: (hot, n) => { if (hot) sfx.letter(n + 1); else sfx.key(); },
      turn: () => sfx.tick(),
    }));
    this.chest = new Chest(on.kit, on.bits, halo, { rattle: () => sfx.roll(0.45), open: (full) => { if (full) sfx.cheer(); else sfx.out(); on.shake(full ? 0.5 : 0.2); } });
    this.chest.root.rotation.x = 0.16;
    this.table.add(crate(on));
    this.root.add(this.chest.root, ...torches(on));
  }

  protected get playing(): boolean {
    return this.view?.phase.name === 'hunt' && !this.view.hunt?.mine;
  }
  protected get hint(): number[] | null {
    return this.view?.hunt?.hint ?? null;
  }

  /* ---------- the room ---------- */

  enter(view: RoomView, before: PhaseName | null, elapsed: number, quick: boolean): void {
    this.view = view;
    const { name } = view.phase;
    this.swipe.drop();
    if (name === 'finale') {
      if (before === 'dig' && !this.on.quiet) for (let k = -2; k <= 2; k++) this.on.bits.burst({ x: k * 0.9, y: 2.6 + Math.abs(k) * 0.5, z: AT.z }, PARTY, 22, 6);
      return this.vacate();
    }
    this.root.visible = true;
    this.on.ground.set('beach');
    this.chest.hide();
    this.board.hold([], false);
    if (name === 'hunt') {
      sfx.whoosh();
      if (before === 'countdown') { sfx.win(); this.on.shake(0.4); }
    }
    if (name === 'dig') {
      this.began = this.t - elapsed / 1000;
      this.spelled = 0;
      for (const c of this.on.people.values()) c.mood('oh');
    }
    this.lineUp(view, quick);
    this.sync(view, quick);
  }

  sync(view: RoomView, now = false): void {
    this.view = view;
    if (!view.hunt || !this.root.visible) return;
    const { letters, dug, flies, mine } = view.hunt;
    this.board.set(letters, dug, flies, now);
    if (view.phase.name === 'hunt') {
      this.swipe.sync({ ids: IDS, letters, kinds: dug.replace(/c/g, '.') });
      if (mine) this.swipe.drop();
    }
    this.lineUp(view, false);
  }

  fx(f: Fx, me: string): void {
    if (f.k === 'dig') {
      this.on.people.get(f.id)?.hop(f.hot ? 6 : 3.5);
      if (f.id !== me) return;
      this.board.sent(this.swipe.path);
      if (f.hot > 1) this.on.shake(0.25);
      buzz(f.hot ? [15, 25, 40] : 15);
    }
    if (f.k === 'treasure') {
      this.on.people.get(f.id)?.emote('dance');
      if (f.id !== me) { sfx.otherLock(); return; }
      this.board.sent(this.swipe.path);
      this.board.cheer(this.swipe.path, ['#fff6a8', '#ffc93c', '#bfff00']);
      sfx.win();
      this.on.shake(0.6);
      buzz([30, 40, 30, 40, 90]);
    }
  }

  /* ---------- every frame ---------- */

  tick(dt: number, t: number): void {
    this.t = t;
    if (!this.root.visible) return;
    const name = this.view?.phase.name;
    this.board.tick(dt, t, name === 'dig');
    this.chest.tick(dt, t);
    if (name === 'countdown' && t - this.scratched > 0.32) {
      // Somebody is still burying it.
      this.scratched = t;
      const i = Math.floor(Math.random() * IDS.length);
      this.board.where(i, this.spot);
      this.on.bits.burst(this.spot, ['#e7c48f', '#c99a63'], 5, 2.6, -9);
      sfx.key();
    }
    if (name === 'dig') this.tell(t);
    else this.guide(t);
  }
  private readonly spot = new THREE.Vector3();

  /** The secret, letter by letter, then the chest. */
  private tell(t: number): void {
    const reveal = this.view!.hunt?.reveal;
    if (!reveal) return;
    this.hand.hide();
    const s = t - this.began;
    const n = Math.min(reveal.path.length, 1 + Math.floor((s - 0.25) / SPELL_S));
    const first = this.view!.seats.find((x) => x.id === reveal.finders[0]?.seat);
    if (n > this.spelled) {
      this.spelled = n;
      this.board.hold(reveal.path.slice(0, n), false, -1, first ? SKINS[first.look.color] : '#ffffff');
      if (s < 1.6) sfx.step(n - 1);
    }
    if (s < CHEST_S || this.chest.up) return;
    const p = besideWord(reveal.path);
    this.chest.root.position.copy(this.table.localToWorld(this.spot.set(p.x, p.y, 1)));
    this.chest.rise(!!first);
    // Came in late: it stands open already.
    if (s > CHEST_S + 1.5) return;
    sfx.drop();
    for (const c of this.on.people.values()) c.emote(first ? 'wow' : 'grr');
    if (first) this.on.people.get(first.id)?.emote('dance');
  }

  shot(view: RoomView, podium: boolean): Shot {
    if (view.phase.name === 'finale') return finaleShot(podium);
    return this.framed(SKY[view.phase.name === 'dig' ? 'dig' : 'hunt']);
  }

  protected vacate(): void {
    this.board.clear();
    this.chest.hide();
    super.vacate();
  }
}

/** The spot on the board where the chest hides the least of the word it belongs to. */
export function besideWord(path: readonly number[]): { x: number; y: number } {
  const mid = (SIDE - 1) / 2;
  let best = { x: 0, y: 0 };
  let least = Infinity;
  for (const y of [-0.1, 1, 2]) for (const x of [0.8, 1.4, 2, 2.6, 3.2]) {
    const hides = path.filter((i) => Math.abs(Math.floor(i / SIDE) - x) < 1.45 && (i % SIDE) > y - 0.6 && (i % SIDE) < y + 2.1).length;
    const cost = hides + (Math.abs(x - mid) + Math.abs(y - 1)) * 0.05;
    if (cost < least) { least = cost; best = { x: (x - mid) * STEP, y: (y - mid - 0.5) * STEP }; }
  }
  return best;
}

/** Planks round a bed of sand. */
function crate({ kit }: Backstage): THREE.Group {
  const g = new THREE.Group();
  const wide = HALF * 2 + 0.2;
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, turn = 0) => {
    const m = new THREE.Mesh(kit.box(w, h, d, 0.1, 5), mat);
    m.position.set(x, y, z);
    m.rotation.z = turn;
    kit.outline(m, 0.05);
    g.add(m);
  };
  const wood = [kit.toon('#a8683c'), kit.toon('#8f5631')];
  add(wide, wide, 0.4, 0, 0, -0.2, kit.toon('#c99a63', { roughness: 0.9 }));
  for (const s of [-1, 1]) {
    add(0.3, wide + 0.62, 0.7, s * (wide / 2 + 0.1), 0, 0.02, wood[0], s * 0.012);
    add(wide + 0.7, 0.3, 0.62, 0, s * (wide / 2 + 0.1), 0.05, wood[1], s * -0.01);
  }
  const nail = kit.toon('#ffd84d', { roughness: 0.3 });
  for (const x of [-1, 1]) for (const y of [-1, 1]) add(0.17, 0.17, 0.12, x * (wide / 2 + 0.1), y * (wide / 2 + 0.1), 0.42, nail);
  return g;
}

/** The posts the crate leans on. */
function torches({ kit }: Backstage): THREE.Object3D[] {
  const wood = kit.toon('#7a4a2c');
  return [-1, 1].map((s) => {
    const leg = new THREE.Mesh(kit.box(0.34, 3, 0.34, 0.08, 4), wood);
    leg.position.set(s * 1.7, 0.75, AT.z - 0.75);
    leg.rotation.x = -LEAN * 0.2;
    kit.outline(leg, 0.05);
    return leg;
  });
}
