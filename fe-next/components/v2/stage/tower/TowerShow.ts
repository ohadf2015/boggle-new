/** Blast Arena on the stage: my tower in front, and everybody racing upwards on their score behind it. */
import * as THREE from 'three';
import { COLS, ROWS } from '@/shared/v2/blast/tower';
import type { Fx, PhaseName, RoomView } from '@/shared/v2/types';
import { buzz, sfx } from '../../sound';
import { PARTY, SKINS, type Paint } from '../kit';
import type { Risers } from '../risers';
import { SKY, finaleShot, type Shot } from '../shots';
import type { Backstage, Show } from '../show';
import { Hand } from '../hand';
import { Blocks, STEP } from './Blocks';
import { Boss } from './Boss';
import { HotBombShow } from './Hot';
import { Ground, type World } from './Ground';
import { Stones } from './Stones';
import { Swipe, type SwipeHooks } from './Swipe';

const FRONT = 2.1;
const FOOT = 0.32;
const TOP = FOOT + ROWS * STEP;
/** The row of players stands on a shelf behind the top of the tower. */
const RACE_Z = FRONT - 1.15;
const SHELF = TOP - 0.75;

export class TowerShow implements Show {
  readonly swipe: Swipe;
  private readonly root = new THREE.Group();
  private readonly blocks: Blocks;
  private readonly frame: THREE.Group;
  private readonly stones: Stones;
  private readonly boss: Boss;
  private readonly hot: HotBombShow;
  private readonly ground: Ground;
  private readonly hand = new Hand(1.15);
  private shown = 0;
  private readonly bulbs: THREE.InstancedMesh;
  private readonly paint: Paint;
  private view: RoomView | null = null;
  private t = 0;
  private readonly ray = new THREE.Raycaster();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -(FRONT + 0.31));
  private readonly row = new THREE.Plane(new THREE.Vector3(0, 0, 1), -RACE_Z);
  private readonly hit = new THREE.Vector3();
  private readonly point = new THREE.Vector2();

  constructor(private readonly on: Backstage, private readonly risers: Risers, private readonly cake: THREE.Object3D, private readonly hooks: SwipeHooks) {
    let lastLand = 0;
    this.blocks = new Blocks(on.kit, on.bits, {
      land: (stone) => {
        if (stone) { sfx.drop(); on.shake(0.35); buzz(20); return; }
        if (this.t - lastLand > 0.05) sfx.tick();
        lastLand = this.t;
      },
      burst: (n) => { this.popped += n; sfx.claim(this.popped); },
    });
    this.blocks.root.position.set(0, FOOT, FRONT);
    this.stones = new Stones(on.kit);
    this.boss = new Boss(on, 0.95, SHELF + 0.2, RACE_Z - 0.6);
    this.hot = new HotBombShow(on);
    this.ground = new Ground(on.kit, FRONT - 1);
    on.scene.add(this.ground.mesh);
    this.paint = on.kit.toon(ARCADE);
    this.frame = tray(on, this.paint);
    this.bulbs = lights();
    this.frame.add(this.bulbs);
    this.frame.position.set(0, FOOT, FRONT);
    this.root.add(this.blocks.root, this.frame, this.stones.root, this.hot.root, this.hand.sprite);
    this.root.visible = false;
    on.scene.add(this.root);
    this.swipe = new Swipe(hooks, (x, y, middle) => this.at(x, y, middle), (refused) => { this.shown = 0; this.blocks.hold(this.swipe.path, this.swipe.good, this.swipe.cursor); if (refused) this.blocks.refuse(refused); });
  }

  private popped = 0;
  private lit = -1;

  private at(px: number, py: number, middle: boolean): number {
    const r = this.on.canvas.getBoundingClientRect();
    this.ray.setFromCamera(this.point.set(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2), this.on.camera);
    const p = this.ray.ray.intersectPlane(this.plane, this.hit);
    return p ? this.blocks.at(p.x, p.y - FOOT, middle) : -1;
  }

  /** Where the tower stands right now. */
  get place(): World | null {
    return this.ground.world;
  }

  enter(view: RoomView, before: PhaseName | null, _elapsed: number, quick: boolean): void {
    this.view = view;
    const { name } = view.phase;
    this.swipe.drop();
    if (name === 'countdown' || name === 'blast') {
      this.root.visible = true;
      if (name === 'countdown') this.blocks.clear();
      if (name === 'blast' && before === 'countdown') { sfx.win(); this.on.shake(0.5); }
      this.race(view, quick);
      this.sync(view, quick);
    } else if (name === 'finale') {
      // The tower goes up in confetti, and the podium grows out of its place.
      if (before === 'blast' && !this.on.quiet) for (let k = -2; k <= 2; k++) this.on.bits.burst({ x: k * 0.9, y: 2 + Math.abs(k) * 0.6, z: FRONT }, SKINS, 22, 6);
      this.vacate();
    }
  }

  /** Clear the stage; everybody who was out of sight is back. */
  private vacate(): void {
    this.blocks.clear();
    this.stones.clear();
    this.hot.clear();
    this.boss.show(false);
    this.root.visible = false;
    this.ground.set(null);
    for (const c of this.on.people.values()) c.root.visible = true;
  }

  sync(view: RoomView, now = false): void {
    this.view = view;
    const { name } = view.phase;
    if (!view.blast || (name !== 'countdown' && name !== 'blast')) return;
    this.blocks.set(view.blast, now);
    this.swipe.sync(view.blast);
    this.race(view, false);
    this.hot.sync(view.blast.hot, view.you);
  }

  /** In a run it is me against the wave: the others show as points, and the boss gets the room. */
  private duel(view: RoomView, quick: boolean): void {
    const run = view.blast!.run!;
    const boss = run.kind === 'boss' && run.state === 'on' && !run.offer;
    this.boss.show(boss);
    this.paint.color.set(run.kind === 'boss' ? '#ff5470' : '#35c9b5');
    this.ground.set(run.kind === 'boss' ? 'lava' : 'castle');
    for (const [id, c] of this.on.people) {
      c.root.visible = id === view.you;
      if (id !== view.you) continue;
      const x = run.kind === 'boss' ? -1.35 : 0;
      const look = view.seats.find((s) => s.id === id)?.look.color ?? 0;
      const fresh = this.risers.raise(id, SKINS[look], { x, z: RACE_Z }, SHELF + 0.35, 1.05, quick);
      c.dancing = !!run.offer || run.state === 'won';
      c.mood(run.state === 'lost' ? 'cry' : run.moves < 3 ? 'oh' : 'smile');
      if (fresh) c.dropIn(x, RACE_Z);
      else if (Math.abs(c.goal.x - x) > 0.1) c.walkTo(x, RACE_Z);
      c.goal.set(x, 0, RACE_Z);
    }
  }

  /** Everybody's block grows with their points; the leader is always the tallest. */
  private race(view: RoomView, quick: boolean): void {
    if (view.blast?.run) return this.duel(view, quick);
    this.boss.show(false);
    this.paint.color.set(ARCADE);
    this.ground.set('arcade');
    const list = view.seats.filter((s) => !s.waiting);
    const most = Math.max(40, ...list.map((s) => s.score));
    const gap = Math.min(1.25, 4.9 / list.length);
    list.forEach((s, i) => {
      const x = (i - (list.length - 1) / 2) * gap;
      const fresh = this.risers.raise(s.id, SKINS[s.look.color], { x, z: RACE_Z }, SHELF + 0.35 + (s.score / most) * 0.7, gap * 0.86, quick);
      const c = this.on.people.get(s.id);
      if (!c || !fresh) return;
      c.dancing = false;
      if (quick) c.place(x, SHELF + 1, RACE_Z);
      else c.dropIn(x, RACE_Z);
      c.goal.set(x, 0, RACE_Z);
    });
  }

  fx(f: Fx, me: string): void {
    if (f.k === 'wave' && f.id === me) {
      if (f.what === 'clear' || f.what === 'won') for (let k = -1; k <= 1; k++) this.on.bits.burst({ x: k * 1.5, y: TOP, z: FRONT + 0.6 }, PARTY, 26, 6);
      else this.boss.laugh();
      return;
    }
    if (f.k === 'bomb') this.hot.fx(f, me);
    if (f.k !== 'pop') return;
    const running = !!this.view?.blast?.run;
    if (running && f.id !== me) return;
    if (running) this.boss.hurt(f.gain > 30);
    const c = this.on.people.get(f.id);
    c?.hop(5);
    if (f.word.length > 4) c?.emote('dance');
    const hit = f.hit && this.on.people.get(f.hit);
    if (hit && f.stones) {
      const from = f.id === me ? this.hit.set(0, TOP - 1, FRONT + 0.6) : this.hit.copy(c?.root.position ?? this.hit).setY((c?.root.position.y ?? 0) + 1.2);
      this.stones.throw(from, hit.root.position.clone().setY(hit.root.position.y + 1.3), f.stones, () => {
        hit.emote('grr');
        hit.hop(4);
        sfx.drop();
        this.on.bits.burst({ x: hit.root.position.x, y: hit.root.position.y + 1.4, z: hit.root.position.z }, ['#6f7690', '#454b60', '#ffd84d'], 14, 4);
      });
    } else if (hit) hit.emote('wow');
    if (f.id !== me) {
      if (f.hit === me || f.prize === 'storm') { sfx.no(); buzz([20, 40, 20]); this.on.shake(0.5); }
      return;
    }
    this.popped = Math.min(6, f.streak);
    this.blocks.burst(f.ids, f.more);
    buzz(f.ids.map(() => 12));
    if (f.bomb || f.prize) { sfx.boom(); this.on.shake(f.bomb ? 0.95 : 0.6); } else this.on.shake(Math.min(0.6, f.gain * 0.02));
  }

  pointer(e: PointerEvent): void {
    if (this.view?.phase.name !== 'blast') return;
    const at = e.type === 'pointerdown' && this.view.blast?.hot?.seat === this.view.you ? this.touched(e) : null;
    if (at) this.hooks.onAim(at);
    else this.swipe.event(e);
  }
  /** Whoever stands under this point of the screen, above the tower. */
  private touched(e: PointerEvent): string | null {
    this.at(e.clientX, e.clientY, true);
    const p = this.ray.ray.intersectPlane(this.row, this.hit);
    if (!p || p.y < TOP - 0.1) return null;
    for (const [id, c] of this.on.people) if (id !== this.view!.you && Math.abs(c.root.position.x - p.x) < 0.6 && p.y < c.root.position.y + 2.6) return id;
    return null;
  }
  key(k: Parameters<Swipe['key']>[0]): void {
    if (this.view?.phase.name === 'blast') this.swipe.key(k);
  }

  tick(dt: number, t: number): void {
    this.t = t;
    const away = this.ground.tick(dt);
    this.cake.position.y = -9 * away;
    this.cake.visible = away < 0.98;
    if (!this.root.visible) return;
    this.blocks.tick(dt, t);
    this.guide(t);
    this.stones.tick(t);
    this.boss.tick(dt, t);
    this.hot.tick(dt, t);
    // Bulbs only come on while points count double: the rest of the time the board is quiet.
    const twice = (this.view?.blast?.doubleUntil ?? 0) > (this.view?.now ?? 0);
    this.bulbs.visible = twice;
    const step = Math.floor(t * (this.on.quiet ? 0 : twice ? 14 : 2));
    if (step === this.lit) return;
    this.lit = step;
    this.ground.paint(step);
    for (let i = 0; i < BULBS; i++) this.bulbs.setColorAt(i, (i + step) % 3 ? DIM : BRIGHT);
    this.bulbs.instanceColor!.needsUpdate = true;
  }

  /** The hand gives way as soon as there is a finger or a key. */
  private guide(t: number): void {
    const hint = this.view?.phase.name === 'blast' && !this.swipe.path.length && this.swipe.cursor < 0 && !this.swipe.sending ? this.view.blast?.hint : null;
    if (!hint?.every((id) => this.blocks.where(id, this.hit))) {
      if (this.shown) this.blocks.hold([], false, this.swipe.cursor);
      this.shown = 0;
      return this.hand.hide();
    }
    const held = this.hand.show(hint.length, t, (i, out) => { this.blocks.where(hint[i], out); });
    if (held !== this.shown) this.blocks.hold(hint.slice(0, held), held === hint.length);
    this.shown = held;
  }

  shot(view: RoomView, podium: boolean): Shot {
    const { name } = view.phase;
    if (name === 'finale') return finaleShot(podium);
    return { at: [0, (TOP + 2.3) / 2, FRONT], w: (COLS * STEP) / 2 + 0.34, h: (TOP + 2.7) / 2, tilt: 3, sky: view.blast?.run ? (view.blast.run.kind === 'boss' ? '#4a1230' : '#0f3a4a') : SKY.blast, rate: 3.2 };
  }

  leave(): void {
    this.swipe.drop();
    if (this.root.visible) this.vacate();
  }
  dispose(): void {
    this.blocks.dispose();
    this.paint.dispose();
    this.bulbs.dispose();
    this.ground.dispose();
    this.hand.dispose();
  }
}

const ARCADE = '#ff5cab';
const BULBS = 34;
const BRIGHT = new THREE.Color('#fff6a8');
const DIM = new THREE.Color('#b98a2e');

/** Bulbs up both sides of the cabinet, like the front of an arcade. */
function lights(): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial(), BULBS);
  const at = new THREE.Matrix4();
  for (let i = 0; i < BULBS; i++) {
    const row = i % (BULBS / 2);
    m.setMatrixAt(i, at.makeTranslation((i < BULBS / 2 ? -1 : 1) * ((COLS * STEP) / 2 + 0.12), 0.15 + (row * ROWS * STEP) / (BULBS / 2), 0.47));
    m.setColorAt(i, DIM);
  }
  m.frustumCulled = false;
  return m;
}

/** The chunky frame the blocks sit in. */
function tray({ kit }: Backstage, paint: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const w = COLS * STEP;
  const h = ROWS * STEP;
  const add = (sx: number, sy: number, sz: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(kit.box(sx, sy, sz, 0.1, 5), mat);
    m.position.set(x, y, z);
    kit.outline(m, 0.05);
    g.add(m);
  };
  add(w + 0.5, 0.3, 1.1, 0, -0.17, 0, paint);
  for (const s of [-1, 1]) add(0.2, h + 0.1, 0.9, s * (w / 2 + 0.12), h / 2, 0, paint);
  add(w, h, 0.12, 0, h / 2, -0.45, kit.toon('#2c2560'));
  return g;
}
