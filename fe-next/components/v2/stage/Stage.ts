/**
 * The one place everything happens. It never cuts to another scene: the camera
 * moves, the crowd arrives, people drop off the cake and climb back on, and the
 * end of a game is the same floor the next one starts from.
 *
 * It draws whatever room it is told about and decides nothing about the game.
 */
import * as THREE from 'three';
import type { Beat, Reveal } from '@/shared/v2/rarest/types';
import type { Fx, GameId, PhaseName, RoomView } from '@/shared/v2/types';
import { buzz, sfx } from '../sound';
import { Character, bumpPeople } from './character';
import { Sky, Sun, mirror, stars, surroundings } from './light';
import { Island, WordToy } from './island';
import { Bits, Kit, PARTY, calm, clamp, dropMaterials, ease, lerp, rand } from './kit';
import { GlobeShow, SKY_SPOT, type GlobeHooks } from './planet/GlobeShow';
import { drawPortrait, groupPhoto } from './portrait';
import { RarestShow } from './rarestShow';
import { BoardShow } from './boardShow';
import { ClassicShow } from './classic/ClassicShow';
import { Ground } from './ground';
import { HuntShow } from './hunt/HuntShow';
import { Risers } from './risers';
import type { Backstage, Show } from './show';
import { Podium } from './podium';
import { Sets, type Place } from './sets';
import { SKY, type Shot } from './shots';
import { TowerShow } from './tower/TowerShow';
import type { SwipeHooks } from './tower/Swipe';
import { finaleOf } from '../hud/summary';

export interface StageHooks extends GlobeHooks, SwipeHooks {
  /** Somebody touched the floor here. */
  onFloor: (x: number, z: number) => void;
  /** My character reached this letter. */
  onLetter: (id: number) => void;
  /** Everybody on the podium, prank included. */
  onPhoto: (photo: HTMLCanvasElement) => void;
}

const TOUCHES = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const;
const LOBBY: Shot = { at: [0, 0.8, -0.5], w: 5, h: 5, tilt: 34, sky: SKY.lobby };

export class Stage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.5, 200);
  private readonly kit: Kit;
  private readonly bits: Bits;
  private readonly island: Island;
  private readonly toy: WordToy;
  private readonly people = new Map<string, Character>();
  private readonly risers: Risers;
  private readonly sky = new Sky();
  private readonly sun = new Sun();
  private readonly stars = stars();
  private readonly quiet = calm();
  private readonly sets: Sets;
  private readonly room: THREE.WebGLRenderTarget;

  private view: RoomView | null = null;
  private phase: PhaseName | null = null;
  private readonly rarest: RarestShow;
  private globe: GlobeShow | null = null;
  private blast: TowerShow | null = null;
  classic: ClassicShow | null = null;
  private hunt: HuntShow | null = null;
  private readonly ground: Ground;
  private readonly podium: Podium;
  /** The game on the table; the lobby has none. */
  private show: Show | null = null;
  private readonly back: Backstage;
  private lastAsk = new Map<number, number>();
  private inset = { top: 0, bottom: 0 };
  private readonly look = new THREE.Vector3(0, 0.4, 0);
  private dist = 30;
  private tilt = 40;
  private shift = 0;
  private shake = 0;
  private w = 1;
  private h = 1;
  private dpr = 1;
  private slow = { seen: 0, late: 0 };
  private raf = 0;
  private last = 0;
  private t = 0;
  private dead = false;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly tags: HTMLElement, font: string, private readonly hooks: StageHooks) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.kit = new Kit(font);
    this.bits = new Bits(260, 0.13, this.quiet);
    this.island = new Island(this.kit);
    this.toy = new WordToy(this.kit, this.bits);
    this.risers = new Risers(this.kit);
    this.podium = new Podium(this.people, this.risers, this.bits, (p) => { this.shake = Math.max(this.shake, p); });
    this.ground = new Ground(this.kit, this.island.root);
    const { scene, camera, kit, bits, people, ground } = this;
    this.back = { scene, camera, canvas, kit, bits, people, ground, quiet: this.quiet, shake: (p) => { this.shake = Math.max(this.shake, p); } };
    this.rarest = new RarestShow(this.back, this.island, this.risers, (id, x, z, quick) => this.home(id, x, z, quick));
    this.renderer.shadowMap.enabled = true;
    this.room = surroundings(this.renderer);
    this.sets = new Sets(kit, SKY_SPOT, this.quiet);
    this.kit.room = this.room.texture;
    mirror(this.scene, this.kit);
    this.scene.add(this.sets.root);
    this.scene.add(this.sky.mesh, this.sun.sky, this.sun.light, this.sun.light.target, this.stars, this.island.root, this.ground.mesh, this.toy.root, this.risers.root, this.podium.rays.mesh, this.bits.mesh);
    for (const e of TOUCHES) canvas.addEventListener(e, this.onPointer);
    canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  resize(): void {
    this.w = this.canvas.clientWidth || window.innerWidth;
    this.h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
    this.rarest?.resize();
  }

  /** Pixels the panels cover at the top and bottom, so the action stays between them. */
  setInsets(top: number, bottom: number): void {
    this.inset = { top, bottom };
  }

  /* ---------- the room changed ---------- */

  sync(view: RoomView, elapsed: number): void {
    const before = this.phase;
    const waited = !!this.view?.prank && !this.view.prank.kind;
    this.view = view;
    this.phase = view.phase.name;
    const lounge = this.phase === 'lobby' || this.phase === 'finale';

    for (const [id, c] of this.people) {
      if (view.seats.some((s) => s.id === id)) continue;
      this.bits.burst({ ...c.root.position, y: 0.8 }, '#ffffff', 16, 3);
      c.root.removeFromParent();
      dropMaterials(c.root, this.kit);
      this.people.delete(id);
      this.risers.drop(id);
    }
    const top = Math.max(0, ...view.seats.map((s) => s.wins));
    const leader = this.results()?.order[0];
    for (const s of view.seats) {
      let c = this.people.get(s.id);
      const fresh = !c;
      if (!c) {
        c = new Character(this.kit);
        this.people.set(s.id, c);
        this.scene.add(c.root);
      }
      c.wear(s.look, this.phase === 'finale' ? s.id === leader : top > 0 && s.wins === top);
      c.root.visible = !this.podium.hides(s.id);
      c.mess(view.prank?.on === s.id ? view.prank.kind : view.blast?.sooty === s.id ? 'soot' : null);
      c.locked = s.locked || (lounge && s.ready);
      if (fresh) c.dropIn(s.x, s.z);
      else if (lounge && before === this.phase && !this.prizes && !c.walking && Math.hypot(c.goal.x - s.x, c.goal.z - s.z) > 0.2) c.walkTo(s.x, s.z);
    }
    this.toy.sync(this.phase === 'lobby' ? view.warm : null, view.lang === 'he', this.t);
    if (waited && view.prank?.kind) this.prank(view.prank.on, view.prank.by);
    if (before !== this.phase) this.enter(before, elapsed);
    else this.show?.sync(view);
  }

  /** People run about on the cake. */
  private get lounge(): boolean { return (this.phase === 'lobby' || this.phase === 'finale') && !this.prizes; }

  private get prizes(): boolean { return this.phase === 'finale' && this.podium.on; }

  private get place(): Place {
    if (this.phase === 'finale' || !this.show) return 'party';
    if (this.show === this.globe) return 'space';
    return this.ground.world ?? 'party';
  }

  private results(): { order: string[] } | null { return this.view && finaleOf(this.view); }

  /** The show of each game. Boards are only built once somebody plays them. */
  private readonly shows: Record<GameId, () => Show> = {
    rarest: () => this.rarest,
    globe: () => (this.globe ??= new GlobeShow(this.back, this.hooks)),
    blast: () => this.towers(),
    run: () => this.towers(),
    classic: () => (this.classic ??= new ClassicShow(this.back, this.risers, this.hooks)),
    hunt: () => (this.hunt ??= new HuntShow(this.back, this.risers, this.hooks, this.sets.glow)),
  };
  private towers = (): TowerShow => (this.blast ??= new TowerShow(this.back, this.risers, this.hooks));
  private get built(): (Show | null)[] { return [this.rarest, this.globe, this.blast, this.classic, this.hunt]; }
  private pickShow(): void {
    const next = this.phase === 'lobby' ? null : this.shows[this.view!.game]();
    if (next !== this.show) this.show?.leave();
    this.show = next;
  }

  private enter(before: PhaseName | null, elapsed: number): void {
    if (this.phase !== 'finale') this.podium.end();
    const view = this.view!;
    const quick = before === null;
    for (const c of this.people.values()) {
      c.dancing = false;
      c.facing = 0;
      c.mood('smile');
    }
    if (before === 'standings' || before === 'finale' || this.phase === 'finale' || this.phase === 'standings' || this.phase === 'lobby') this.risers.clear();
    if (this.phase !== 'lobby') this.toy.root.visible = false;
    this.pickShow();
    if (this.phase === 'countdown') sfx.whoosh();
    this.show?.enter(view, before, elapsed, quick);
    if (this.phase === 'lobby') {
      this.island.light(5);
      for (const s of view.seats) this.home(s.id, s.x, s.z, quick);
    }
    if (this.phase === 'finale') {
      this.island.light(5);
      this.podium.start(this.results()?.order ?? [], elapsed / 1000, quick);
    }
  }

  private home(id: string, x: number, z: number, quick: boolean): void {
    const c = this.people.get(id);
    if (!c) return;
    c.floor = 0;
    if (c.falling || quick) c.dropIn(x, z);
    else c.walkTo(x, z);
  }

  /* ---------- the podium ---------- */

  private photoAt = 0;
  private prank(on: string, by: string): void {
    const c = this.people.get(on);
    if (!c || !this.prizes) return;
    c.dancing = false;
    c.mood('oh');
    c.hop(3);
    this.bits.burst({ ...c.root.position, y: c.root.position.y + 1.2 }, '#ffffff', 40, 5);
    for (const [id, other] of this.people) if (id !== on) other.emote(id === by ? 'dance' : 'laugh');
    sfx.splat();
    buzz([40, 30, 80]);
    this.shake = 0.8;
    this.podium.stay(3.4);
    this.photoAt = this.t + 1.3;
  }

  private endPodium(): void {
    this.podium.end();
    this.risers.clear(this.bits);
    for (const s of this.view!.seats) {
      const c = this.people.get(s.id);
      if (!c) continue;
      c.floor = 0;
      c.dancing = false;
      c.root.visible = true;
      c.walkTo(s.x, s.z);
    }
  }

  /* ---------- the reveal ---------- */

  /** One beat of Rarest Word's reveal. */
  beat(b: Beat, reveal: Reveal, late: boolean): void {
    this.rarest.beat(b, reveal, late);
  }

  /** The globe, while it is being played. */
  get planet(): GlobeShow | null {
    return this.show === this.globe ? this.globe : null;
  }

  /** A board to swipe on, while it is being played. */
  get board(): TowerShow | BoardShow | null {
    return this.show instanceof TowerShow || this.show instanceof BoardShow ? this.show : null;
  }

  /* ---------- small moments ---------- */

  fx(list: Fx[], me: string): void {
    for (const f of list) {
      if (f.k === 'cheer') {
        this.toy.party();
        sfx.cheer();
        for (const c of this.people.values()) c.emote('dance');
        continue;
      }
      this.show?.fx?.(f, me);
      const c = this.people.get(f.id);
      if (!c) continue;
      if (f.k === 'move' && this.lounge) c.walkTo(f.x, f.z);
      else if (f.k === 'emote') {
        c.emote(f.e);
        if (f.e === 'love') this.bits.burst({ ...c.root.position, y: 1.9 }, '#ff5cab', 10, 2.4, 1);
        if (f.id === me) sfx.boop();
      } else if (f.k === 'typing') c.hop(1.5);
      else if (f.k === 'grab') {
        this.toy.fly(f.ch, f.slot, f.x, f.z);
        c.hop(5);
        sfx.letter(f.slot);
        if (f.id === me) buzz(15);
      }
    }
  }

  /** My own steps show at once; everybody else hears of them from the server. */
  walkMe(x: number, z: number): void {
    const me = this.view && this.people.get(this.view.you);
    if (me && this.lounge) me.walkTo(x, z);
  }

  private readonly ray = new THREE.Raycaster();
  private readonly floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private lastTouch = 0;
  private readonly onPointer = (e: PointerEvent) => {
    if (this.phase !== 'lobby' && this.phase !== 'finale') return this.show?.pointer?.(e);
    if (e.type !== 'pointerdown' && e.type !== 'pointermove') return;
    if (e.type === 'pointermove' && (e.buttons === 0 || e.timeStamp - this.lastTouch < 140)) return;
    this.lastTouch = e.timeStamp;
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera);
    const p = this.ray.ray.intersectPlane(this.floorPlane, new THREE.Vector3());
    if (p) this.hooks.onFloor(p.x, p.z);
  };

  /** A trackpad or a wheel turns the globe. */
  private readonly onWheel = (e: WheelEvent) => {
    if (!this.planet || this.phase !== 'grab') return;
    e.preventDefault();
    this.planet.spin(-e.deltaX, -e.deltaY);
  };

  private pickUp(): void {
    const me = this.view && this.people.get(this.view.you);
    if (!me || !this.toy.root.visible) return;
    for (const [id, p] of this.toy.letters) {
      if (Math.hypot(p.x - me.root.position.x, p.z - me.root.position.z) > 0.95 || this.t - (this.lastAsk.get(id) ?? -9) < 0.8) continue;
      this.lastAsk.set(id, this.t);
      this.hooks.onLetter(id);
    }
  }

  /* ---------- every frame ---------- */

  private readonly frame = (now: number) => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.frame);
    const ms = this.last ? now - this.last : 16;
    this.last = now;
    const dt = Math.min(ms / 1000, 0.05);
    this.t += dt;
    this.pace(ms);
    if (!this.view) return;
    if (this.prizes && this.view.prank && !this.view.prank.kind) this.podium.stay(1);
    if (this.photoAt && this.t >= this.photoAt) {
      this.photoAt = 0;
      if (this.prizes) this.hooks.onPhoto(groupPhoto(this.renderer, this.scene, this.people.size, 900));
      sfx.shutter();
    }
    if (this.podium.tick(dt) && this.phase === 'finale') this.endPodium();

    this.risers.tick(dt, this.people);
    if (this.lounge) {
      bumpPeople([...this.people.values()], sfx.boop);
      this.pickUp();
    }
    for (const c of this.people.values()) {
      if (c.tick(dt, this.t)) {
        this.bits.burst({ ...c.root.position, y: c.floor + 0.1 }, '#ffffff', 8, 2.4);
        sfx.drop();
      }
      if (c.falling && c.root.position.y < -14) c.root.visible = false;
    }
    if (this.prizes && Math.random() < dt * (this.quiet ? 1 : 6)) {
      this.bits.burst({ x: rand(-3, 3), y: rand(4, 6), z: rand(0, 2) }, PARTY, 6, 2, -3, 2);
    }
    this.stars.visible = this.place !== 'garden';
    this.ground.tick(dt);
    this.sets.go(this.place);
    this.sets.tick(dt, this.t);
    this.island.tick(dt, this.t);
    this.toy.tick(dt, this.t);
    for (const s of this.built) s?.tick(dt, this.t);
    this.bits.tick(dt);
    this.aim(dt);
    this.renderer.render(this.scene, this.camera);
    this.moveTags();
  };

  private aim(dt: number): void {
    const s = this.show?.shot(this.view!, this.prizes) ?? LOBBY;
    const k = ease(s.rate ?? 3, dt);
    const top = Math.min(this.inset.top, s.maxTop ?? Infinity);
    const free = Math.max(120, this.h - top - this.inset.bottom);
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const want = Math.max(s.w / (half * this.camera.aspect), (s.h * this.h) / (half * free));
    this.look.lerp(this.probe.set(...s.at), k);
    this.dist = lerp(this.dist, want, k);
    this.tilt = lerp(this.tilt, s.tilt, k);
    this.shift = lerp(this.shift, (this.inset.bottom - top) / 2, k);
    this.sky.color.lerp(this.skyTo.set(s.sky), ease(2.5, dt));

    this.shake = Math.max(0, this.shake - dt * 1.6);
    const j = this.quiet ? 0 : this.shake * this.shake * 0.5;
    const a = THREE.MathUtils.degToRad(this.tilt);
    const sway = this.quiet ? 0 : Math.sin(this.t * 0.25) * 0.05;
    this.camera.position.set(
      this.look.x + Math.sin(sway) * Math.cos(a) * this.dist + rand(-j, j),
      this.look.y + Math.sin(a) * this.dist + rand(-j, j),
      this.look.z + Math.cos(sway) * Math.cos(a) * this.dist,
    );
    this.camera.lookAt(this.look);
    this.sun.follow(this.look, half * this.dist * Math.max(1, this.camera.aspect));
    this.camera.setViewOffset(this.w, this.h, 0, this.shift, this.w, this.h);
  }

  private readonly probe = new THREE.Vector3();
  private readonly skyTo = new THREE.Color();
  /** Tag widths, measured by the browser when they change: reading them in a frame forces a layout. */
  private readonly wide = new WeakMap<Element, number>();
  private readonly watching = new ResizeObserver((list) => { for (const e of list) this.wide.set(e.target, (e.target as HTMLElement).offsetWidth); });
  private moveTags(): void {
    for (const el of this.tags.children as HTMLCollectionOf<HTMLElement>) {
      const c = this.people.get(el.dataset.seat ?? '');
      if (!c || !c.root.visible) {
        el.style.visibility = 'hidden';
        continue;
      }
      if (this.planet && this.phase !== 'finale') {
        if (!this.planet.head(el.dataset.seat!, this.probe)) {
          el.style.visibility = 'hidden';
          continue;
        }
      } else {
        this.probe.copy(c.root.position);
        this.probe.y += 1.95 + c.tall;
      }
      this.probe.project(this.camera);
      if (!this.wide.has(el)) {
        this.wide.set(el, 90);
        this.watching.observe(el);
      }
      const half = this.wide.get(el)! / 2 + 4;
      const x = clamp(((this.probe.x + 1) / 2) * this.w, half, this.w - half);
      const y = Math.max(((1 - this.probe.y) / 2) * this.h, this.board ? this.inset.top + 26 : 0);
      el.style.visibility = y > this.h + 60 ? 'hidden' : 'visible';
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
      el.style.zIndex = String(Math.round((1 - this.probe.z) * 10000));
    }
  }

  /** On a slow phone draw fewer pixels rather than fewer frames. */
  private pace(ms: number): void {
    if (ms > 200) return;
    this.slow.seen++;
    if (ms > 22) this.slow.late++;
    if (this.slow.seen < 60) return;
    if (this.slow.late > 30 && this.dpr > 1) {
      this.dpr = Math.max(1, this.dpr - 0.35);
      this.resize();
    } else if (this.slow.late > 30) this.sun.light.castShadow = false;
    this.slow = { seen: 0, late: 0 };
  }

  portrait(seat: string, size: number): HTMLCanvasElement | null {
    const s = this.view?.seats.find((x) => x.id === seat);
    return s ? drawPortrait(this.renderer, this.kit, s.look, this.results()?.order[0] === seat, size, this.view!.prank?.on === seat ? this.view!.prank.kind : null) : null;
  }

  /** The globe with my land in front, for the picture people share. */
  globePicture(seat: string, size: number): HTMLCanvasElement | null {
    return this.globe?.picture(this.renderer, seat, size) ?? null;
  }

  dispose(): void {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    for (const e of TOUCHES) this.canvas.removeEventListener(e, this.onPointer);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.watching.disconnect();
    this.sun.light.dispose();
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      for (const x of Array.isArray(m) ? m : m ? [m] : []) x.dispose();
    });
    for (const s of this.built) s?.dispose();
    this.sets.dispose();
    this.room.dispose();
    this.ground.dispose();
    this.podium.rays.dispose();
    this.bits.dispose();
    this.kit.dispose();
    this.renderer.dispose();
  }
}
