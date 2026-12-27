/** Classic on the stage: a table of letter dice in a sunny garden, with everybody watching from behind it. */
import * as THREE from 'three';
import { CELLS, NEAR, SIDE } from '@/shared/v2/classic/board';
import type { Fx, PhaseName, RoomView } from '@/shared/v2/types';
import type { BoardKey } from '../../hud/Keys';
import { buzz, sfx } from '../../sound';
import { Hand } from '../hand';
import { PARTY, SKINS } from '../kit';
import { race } from '../race';
import type { Risers } from '../risers';
import type { Backstage, Show } from '../show';
import { SKY, finaleShot, type Shot } from '../shots';
import { Swipe, type SwipeHooks } from '../tower/Swipe';
import { Dice, HALF } from './Dice';

/** The table leans towards the players on their phones, like a display in a shop window. */
const LEAN = 0.62;
const TILT = 25;
const AT = new THREE.Vector3(0, 2, 2.6);
/** Where the row of players stands: behind the far edge of the table. */
const RACE_Z = AT.z - HALF * Math.sin(LEAN) - 1.05;
const SHELF = AT.y + HALF * Math.cos(LEAN) - 0.95;
/** Seconds between two letters when the ending spells a word. */
const SPELL_S = 0.11;
const IDS = Array.from({ length: CELLS }, (_, i) => i);

export class ClassicShow implements Show {
  readonly swipe: Swipe;
  private readonly root = new THREE.Group();
  private readonly table = new THREE.Group();
  private readonly tray: THREE.Group;
  private readonly dice: Dice;
  private readonly hand = new Hand(1.2);
  private view: RoomView | null = null;
  private t = 0;
  private shown = 0;
  /** When the ending began, on the stage's own clock, and how much of it was shown. */
  private began = 0;
  private told = '';
  private rolled = 0;
  private readonly ray = new THREE.Raycaster();
  private readonly plane = new THREE.Plane();
  private readonly hit = new THREE.Vector3();
  private readonly point = new THREE.Vector2();

  constructor(private readonly on: Backstage, private readonly risers: Risers, hooks: SwipeHooks) {
    this.dice = new Dice(on.kit, on.bits, { land: (n) => { sfx.key(); if (n > 2) sfx.tick(); on.shake(0.12); buzz(6); } });
    this.tray = tray(on);
    this.table.add(this.tray, this.dice.root);
    this.table.position.copy(AT);
    this.table.rotation.x = -LEAN;
    this.root.add(this.table, foot(on), this.hand.sprite);
    this.root.visible = false;
    on.scene.add(this.root);
    this.root.updateMatrixWorld(true);
    // Fingers point at the tops of the dice.
    this.dice.root.localToWorld(this.hit.set(0, 0, 0.8));
    this.plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, Math.sin(LEAN), Math.cos(LEAN)), this.hit);
    this.swipe = new Swipe(hooks, (x, y, middle) => this.at(x, y, middle), (refused) => {
      this.shown = 0;
      this.dice.hold(this.swipe.path, this.swipe.good, this.swipe.cursor);
      if (refused) this.dice.refuse(refused);
    }, { cols: SIDE, rows: SIDE, near: NEAR });
  }

  private get playing(): boolean {
    return this.view?.phase.name === 'find';
  }

  private at(px: number, py: number, middle: boolean): number {
    const r = this.on.canvas.getBoundingClientRect();
    this.ray.setFromCamera(this.point.set(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2), this.on.camera);
    const p = this.ray.ray.intersectPlane(this.plane, this.hit);
    if (!p) return -1;
    this.dice.root.worldToLocal(p);
    return this.dice.at(p.x, p.y, middle);
  }

  /* ---------- the room ---------- */

  enter(view: RoomView, before: PhaseName | null, elapsed: number, quick: boolean): void {
    this.view = view;
    const { name } = view.phase;
    this.swipe.drop();
    if (name === 'finale') {
      if (before === 'only' && !this.on.quiet) for (let k = -2; k <= 2; k++) this.on.bits.burst({ x: k * 0.9, y: 2.6 + Math.abs(k) * 0.5, z: AT.z }, PARTY, 22, 6);
      return this.vacate();
    }
    this.root.visible = true;
    this.on.ground.set('garden');
    if (name === 'countdown') this.dice.tumble(view.lang === 'he');
    if (name === 'find' && before === 'countdown') { sfx.win(); this.on.shake(0.5); }
    if (name === 'only') {
      this.began = this.t - elapsed / 1000;
      this.told = '';
      sfx.whoosh();
      for (const c of this.on.people.values()) c.mood('oh');
    }
    race(this.on, this.risers, view, { z: RACE_Z, shelf: SHELF, wide: 5.2 }, quick);
    this.sync(view, quick);
  }

  sync(view: RoomView, now = false): void {
    this.view = view;
    if (!view.classic || !this.root.visible) return;
    const { letters, gold } = view.classic;
    this.dice.set(letters, gold, now);
    if (this.playing) this.swipe.sync({ ids: IDS, letters, kinds: IDS.map((i) => (i === gold ? 'd' : '.')).join('') });
    race(this.on, this.risers, view, { z: RACE_Z, shelf: SHELF, wide: 5.2 }, false);
  }

  fx(f: Fx, me: string): void {
    if (f.k !== 'find') return;
    const c = this.on.people.get(f.id);
    c?.hop(5);
    if (f.n > 4) c?.emote('dance');
    if (f.gold) this.on.shake(0.4);
    if (f.id !== me) {
      if (f.gold) sfx.otherLock();
      return;
    }
    if (f.gold || f.n > 4) sfx.lock();
    for (let i = 0; i < f.n; i++) setTimeout(() => sfx.claim(i + Math.min(5, f.streak - 1)), i * 50);
    this.dice.cheer(this.swipe.path, f.gold ? ['#fff6a8', '#ffc93c', '#ffffff'] : ['#bfff00', '#ffffff', '#3fe3f2']);
    buzz(IDS.slice(0, f.n).map(() => 12));
  }

  /** Turn the table a quarter: the same letters, seen from another side. */
  turn(): void {
    if (!this.playing) return;
    sfx.whoosh();
    buzz(12);
    this.swipe.drop();
    this.dice.turn();
  }

  pointer(e: PointerEvent): void {
    if (this.playing) this.swipe.event(e);
  }
  key(k: BoardKey): void {
    if (!this.playing) return;
    if (typeof k === 'object' && 'step' in k) {
      // The arrows go where the eye sees them go, however the table stands.
      let [x, y] = k.step;
      for (let q = this.dice.turns % 4; q > 0; q--) [x, y] = [-y, x];
      return this.swipe.key({ step: [x, y] });
    }
    this.swipe.key(k);
  }

  /* ---------- every frame ---------- */

  tick(dt: number, t: number): void {
    this.t = t;
    if (!this.root.visible) return;
    // While it turns, the tray comes up off its legs and steps back, so its corners stay in the picture.
    const up = this.dice.tick(dt, t, this.tray);
    this.table.scale.setScalar(1 - up * 0.27);
    this.table.position.y = AT.y + up * 0.55;
    if (this.view?.phase.name === 'countdown' && t - this.rolled > 0.13) {
      this.rolled = t;
      sfx.tick(Math.random() < 0.4);
    }
    if (this.view?.phase.name === 'only') this.tell(t);
    else this.guide(t);
  }

  /** The hand gives way as soon as there is a finger or a key. */
  private guide(t: number): void {
    const hint = this.playing && !this.swipe.path.length && this.swipe.cursor < 0 && !this.swipe.sending ? this.view!.classic?.hint : null;
    if (!hint) {
      if (this.shown) this.dice.hold([], false, this.swipe.cursor);
      this.shown = 0;
      return this.hand.hide();
    }
    const held = this.hand.show(hint.length, t, (i, out) => this.dice.where(hint[i], out));
    if (held !== this.shown) this.dice.hold(hint.slice(0, held), held === hint.length);
    this.shown = held;
  }

  /** The ending: the table spells each player's best word that nobody else had, in their colour. */
  private tell(t: number): void {
    const reveal = this.view!.classic?.reveal;
    if (!reveal) return;
    this.hand.hide();
    const ms = (t - this.began) * 1000;
    const beat = [...reveal.beats, ...(reveal.missed ? [{ ...reveal.missed, seat: '' }] : [])].filter((b) => ms >= b.at).pop();
    if (!beat) return;
    const n = Math.min(beat.path.length, 1 + Math.floor((ms - beat.at) / 1000 / SPELL_S));
    const key = `${beat.at}:${n}`;
    if (key === this.told) return;
    const caught = this.told.startsWith(`${beat.at}:`) || ms - beat.at < 400;
    this.told = key;
    const seat = this.view!.seats.find((s) => s.id === beat.seat);
    const color = seat ? SKINS[seat.look.color] : '#ffffff';
    this.dice.hold(beat.path.slice(0, n), false, -1, color);
    if (caught) sfx.step(n - 1);
    if (n < beat.path.length || !caught) return;
    this.dice.cheer(beat.path, [color, '#ffffff']);
    if (!seat) {
      sfx.out();
      for (const c of this.on.people.values()) c.emote('wow');
      return;
    }
    sfx.win();
    if (beat.seat === this.view!.you) { this.on.shake(0.5); buzz([30, 40, 90]); }
    this.on.people.get(beat.seat)?.emote('dance');
  }

  shot(view: RoomView, podium: boolean): Shot {
    if (view.phase.name === 'finale') return finaleShot(podium);
    return { at: [0, 3.15, AT.z - 0.7], w: HALF + 0.5, h: 3.75, tilt: TILT, sky: SKY.find, rate: 3.2 };
  }

  private vacate(): void {
    this.dice.clear();
    this.hand.hide();
    this.root.visible = false;
    this.on.ground.set(null);
  }
  leave(): void {
    this.swipe.drop();
    if (this.root.visible) this.vacate();
  }
  dispose(): void {
    this.dice.dispose();
    this.hand.dispose();
  }
}

/** The part of the table that turns: a deep tray with a fat rim. */
function tray({ kit }: Backstage): THREE.Group {
  const g = new THREE.Group();
  const wide = HALF * 2 + 0.2;
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(kit.box(w, h, d, 0.12, 5), mat);
    m.position.set(x, y, z);
    kit.outline(m, 0.05);
    g.add(m);
  };
  const rim = kit.toon('#ff7a45');
  add(wide, wide, 0.3, 0, 0, -0.17, kit.toon('#3b2f86'));
  for (const s of [-1, 1]) {
    add(0.26, wide + 0.4, 0.62, s * (wide / 2 + 0.07), 0, 0.02, rim);
    add(wide + 0.4, 0.26, 0.62, 0, s * (wide / 2 + 0.07), 0.02, rim);
  }
  return g;
}

/** What the table stands on. It stays put while the tray turns. */
function foot({ kit }: Backstage): THREE.Group {
  const g = new THREE.Group();
  const wood = kit.toon('#8a5a3c');
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(kit.box(0.34, 3, 0.34, 0.08, 4), wood);
    leg.position.set(s * 1.7, 0.75, AT.z - 0.75);
    kit.outline(leg, 0.05);
    g.add(leg);
  }
  return g;
}
