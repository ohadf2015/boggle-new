/**
 * The one place everything happens. It never cuts to another scene: the camera
 * moves, the crowd arrives, people drop off the cake and climb back on, and the
 * end of a game is the same floor the next one starts from.
 *
 * It draws whatever room it is told about and decides nothing about the game.
 */
import * as THREE from 'three';
import type { Beat, Reveal } from '@/shared/v2/rarest/types';
import type { Fx, PhaseName, RoomView } from '@/shared/v2/types';
import { buzz, sfx } from '../sound';
import { Character, bumpPeople } from './character';
import { CrowdStand } from './crowd';
import { Island, WordToy } from './island';
import { Bits, Kit, PARTY, SKINS, calm, clamp, dropMaterials, ease, lerp, rand } from './kit';
import { drawPortrait } from './portrait';
import { Risers } from './risers';
import { PODIUM, lineUp, pillarX, shotFor } from './shots';

export interface StageHooks {
  /** Somebody touched the floor here. */
  onFloor: (x: number, z: number) => void;
  /** My character reached this letter. */
  onLetter: (id: number) => void;
}

const PODIUM_SECONDS = 5.5;
/** The stand waits under the cake and rises when a game starts. */
const STAND_UP = -0.9;
const STAND_DOWN = -24;

export class Stage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.5, 200);
  private readonly kit: Kit;
  private readonly bits: Bits;
  private readonly island: Island;
  private readonly crowd: CrowdStand;
  private readonly toy: WordToy;
  private readonly people = new Map<string, Character>();
  private readonly risers: Risers;
  private readonly sky = new THREE.Color('#2b2359');
  private readonly quiet = calm();

  private view: RoomView | null = null;
  private phase: PhaseName | null = null;
  private winner: number | null = null;
  private winnerSeats: string[] = [];
  private podiumUntil = 0;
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
    this.crowd = new CrowdStand(this.kit);
    this.toy = new WordToy(this.kit, this.bits);
    this.risers = new Risers(this.kit);
    this.crowd.root.position.set(0, STAND_DOWN, -6.4);
    this.scene.background = this.sky;
    const sun = new THREE.DirectionalLight('#fff4dc', 2.1);
    sun.position.set(3, 7, 5);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#8f7fd0', 1.7), sun, stars(), this.island.root, this.crowd.root, this.toy.root, this.risers.root, this.bits.mesh);
    canvas.addEventListener('pointerdown', this.onPointer);
    canvas.addEventListener('pointermove', this.onPointer);
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  resize(): void {
    this.w = this.canvas.clientWidth || window.innerWidth;
    this.h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.crowd.layout(this.camera.aspect);
  }

  /** Pixels the panels cover at the top and bottom, so the action stays between them. */
  setInsets(top: number, bottom: number): void {
    this.inset = { top, bottom };
  }

  /* ---------- the room changed ---------- */

  sync(view: RoomView, elapsed: number): void {
    const before = this.phase;
    this.view = view;
    this.phase = view.phase.name;
    const lounge = this.phase === 'lobby' || this.phase === 'finale';

    for (const [id, c] of this.people) {
      if (view.seats.some((s) => s.id === id)) continue;
      this.bits.burst({ ...c.root.position, y: 0.8 }, '#ffffff', 16, 3);
      this.scene.remove(c.root);
      dropMaterials(c.root, this.kit);
      this.people.delete(id);
      this.risers.drop(id);
    }
    const top = Math.max(0, ...view.seats.map((s) => s.wins));
    const leader = view.rarest?.finale?.order[0];
    for (const s of view.seats) {
      let c = this.people.get(s.id);
      const fresh = !c;
      if (!c) {
        c = new Character(this.kit);
        this.people.set(s.id, c);
        this.scene.add(c.root);
      }
      c.wear(s.look, this.phase === 'finale' ? s.id === leader : top > 0 && s.wins === top);
      c.root.visible = true;
      c.locked = s.locked || (lounge && s.ready);
      if (fresh) c.dropIn(s.x, s.z);
      else if (lounge && before === this.phase && !this.podium && !c.walking && Math.hypot(c.goal.x - s.x, c.goal.z - s.z) > 0.2) c.walkTo(s.x, s.z);
    }
    this.toy.sync(this.podium ? null : view.warm, view.lang === 'he', this.t);
    if (before !== this.phase) this.enter(before, elapsed);
    if (this.phase === 'standings') this.raisePillars();
  }

  private get podium(): boolean {
    return this.phase === 'finale' && this.t < this.podiumUntil;
  }

  private playing() {
    return this.view!.seats.filter((s) => !s.waiting);
  }

  private enter(before: PhaseName | null, elapsed: number): void {
    const view = this.view!;
    const quick = before === null;
    this.winner = null;
    this.winnerSeats = [];
    this.crowd.setHype(0.3);
    for (const c of this.people.values()) {
      c.dancing = false;
      c.facing = 0;
      c.mood('smile');
    }
    if (before === 'standings' || before === 'finale' || this.phase === 'standings' || this.phase === 'lobby') this.risers.clear();
    if (this.phase !== 'lobby' && this.phase !== 'finale') this.toy.root.visible = false;

    switch (this.phase) {
      case 'lobby':
        this.crowd.clear();
        this.island.light(5);
        for (const s of view.seats) this.home(s.id, s.x, s.z, quick);
        break;
      case 'countdown':
        this.crowd.fill(quick);
        this.island.light(5);
        this.takeLine(quick);
        sfx.whoosh();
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
        this.playing().forEach((s) => this.people.get(s.id)?.mood('oh'));
        // No word, no place in the show.
        view.rarest?.reveal?.rows.filter((r) => !r.word).forEach((r) => this.people.get(r.seat)?.fall());
        break;
      case 'standings':
        this.island.light(5 - view.phase.round, this.bits);
        this.crowd.fill(quick);
        break;
      case 'finale':
        this.podiumUntil = this.t + Math.max(0, PODIUM_SECONDS - elapsed / 1000);
        this.crowd.fill(quick);
        this.crowd.setHype(1);
        this.island.light(5);
        this.toPodium(quick);
        this.toy.root.visible = false;
        break;
      default:
    }
  }

  private home(id: string, x: number, z: number, quick: boolean): void {
    const c = this.people.get(id);
    if (!c) return;
    c.floor = 0;
    if (c.falling || quick) c.dropIn(x, z);
    else c.walkTo(x, z);
  }

  private takeLine(quick: boolean): void {
    const line = this.playing();
    line.forEach((s, i) => {
      const p = lineUp(line.length, i);
      if (!p.up) this.home(s.id, p.x, p.z, quick);
      else if (this.risers.raise(s.id, '#ffc27a', p, p.up, 1.3, quick)) this.people.get(s.id)?.dropIn(p.x, p.z);
    });
    this.view!.seats.filter((s) => s.waiting).forEach((s, i) => this.home(s.id, 4.2, 0.6 - i * 1.3, quick));
  }

  /* ---------- pillars and the podium ---------- */

  private raisePillars(): void {
    const list = [...this.playing()].sort((a, b) => b.score - a.score);
    const most = Math.max(1, list[0]?.score ?? 1);
    list.forEach((s, i) => {
      const x = pillarX(list.length, i);
      if (this.risers.raise(s.id, SKINS[s.look.color], { x, z: 1.5 }, 0.25 + (s.score / most) * 3.1)) this.people.get(s.id)?.dropIn(x, 1.5);
    });
    this.view!.seats.filter((s) => s.waiting).forEach((s, i) => this.home(s.id, 4.3, -1 - i * 1.3, false));
  }

  private toPodium(quick: boolean): void {
    const order = this.view!.rarest?.finale?.order ?? [];
    this.risers.clear();
    order.forEach((id, i) => {
      const c = this.people.get(id);
      if (!c) return;
      if (i < 3) {
        const spot = PODIUM[i];
        this.risers.raise(id, ['#ffd84d', '#cfd6ea', '#ff9d5c'][i], spot, spot.h, 1.6, quick);
        c.floor = 0;
        c.dropIn(spot.x, spot.z);
        c.dancing = i === 0;
        c.mood('joy');
      } else {
        c.floor = 0;
        c.dropIn((i - 3 - (order.length - 4) / 2) * 1.5, 2.3);
        c.emote('wave');
      }
    });
  }

  private endPodium(): void {
    this.podiumUntil = 0;
    this.risers.clear(this.bits);
    for (const s of this.view!.seats) {
      const c = this.people.get(s.id);
      if (!c) continue;
      c.floor = 0;
      c.dancing = false;
      c.walkTo(s.x, s.z);
    }
    this.crowd.setHype(0.45);
    this.toy.sync(this.view!.warm, this.view!.lang === 'he', this.t);
  }

  /* ---------- the reveal ---------- */

  /** One beat of the show. `late` when we joined halfway: jump there without the drama. */
  beat(b: Beat, reveal: Reveal, late: boolean): void {
    this.crowd.leaveUntil(b.left, late);
    if (b.k === 'call' || b.k === 'drain') {
      if (!late) this.shake = Math.min(0.5, 0.12 + b.n / 500);
      return;
    }
    if (b.k === 'out') {
      for (const id of b.seats) {
        const c = this.people.get(id);
        if (!c) continue;
        if (!late) this.bits.burst({ ...c.root.position, y: 0.4 }, '#ffffff', 16, 4);
        c.fall();
      }
      if (!late) this.shake = 0.6;
      return;
    }
    this.winnerSeats = b.seats;
    const xs = b.seats.map((id) => this.people.get(id)?.root.position.x ?? 0);
    this.winner = xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length);
    this.crowd.setHype(1);
    for (const id of b.seats) {
      const c = this.people.get(id);
      if (!c) continue;
      c.mood('joy');
      c.dancing = true;
      if (!late) this.bits.burst({ ...c.root.position, y: 2 }, PARTY, 60, 7, -6, 1.8);
    }
    if (!late) this.shake = reveal.rows.some((r) => r.best) ? 0.8 : 0.4;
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
      const c = this.people.get(f.id);
      if (!c) continue;
      if (f.k === 'move' && !this.podium) c.walkTo(f.x, f.z);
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
    if (me && !this.podium) me.walkTo(x, z);
  }

  private readonly ray = new THREE.Raycaster();
  private readonly floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private lastTouch = 0;
  private readonly onPointer = (e: PointerEvent) => {
    if (this.phase !== 'lobby' && this.phase !== 'finale') return;
    if (e.type === 'pointermove' && (e.buttons === 0 || e.timeStamp - this.lastTouch < 140)) return;
    this.lastTouch = e.timeStamp;
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera);
    const p = this.ray.ray.intersectPlane(this.floorPlane, new THREE.Vector3());
    if (p) this.hooks.onFloor(p.x, p.z);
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
    if (this.podiumUntil && this.t >= this.podiumUntil && this.phase === 'finale') this.endPodium();

    this.risers.tick(dt, this.people);
    const lounge = (this.phase === 'lobby' || this.phase === 'finale') && !this.podium;
    if (lounge) {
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
    if ((this.winnerSeats.length || this.podium) && Math.random() < dt * (this.quiet ? 1 : 6)) {
      this.bits.burst({ x: rand(-3, 3), y: rand(4, 6), z: rand(0, 2) }, PARTY, 6, 2, -3, 2);
    }
    this.island.tick(dt, this.t);
    this.toy.tick(dt, this.t);
    const stand = this.crowd.root.position;
    stand.y = lerp(stand.y, this.phase === 'lobby' ? STAND_DOWN : STAND_UP, ease(this.phase === 'lobby' ? 1.5 : 3.2, dt));
    this.crowd.tick(this.t);
    this.bits.tick(dt);
    this.aim(dt);
    this.renderer.render(this.scene, this.camera);
    this.moveTags();
  };

  private aim(dt: number): void {
    const s = shotFor(this.view!, this.crowd.size, { winner: this.winner, podium: this.podium });
    const k = ease(this.phase === 'reveal' && this.winner !== null ? 4.5 : 3, dt);
    // The big count reads fine over the crowd, so there the picture may run up behind it.
    const top = this.phase === 'reveal' && this.winner === null ? Math.min(this.inset.top, 76) : this.inset.top;
    const free = Math.max(120, this.h - top - this.inset.bottom);
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const want = Math.max(s.w / (half * this.camera.aspect), (s.h * this.h) / (half * free));
    this.look.lerp(new THREE.Vector3(...s.at), k);
    this.dist = lerp(this.dist, want, k);
    this.tilt = lerp(this.tilt, s.tilt, k);
    this.shift = lerp(this.shift, (this.inset.bottom - top) / 2, k);
    this.sky.lerp(new THREE.Color(s.sky), ease(2.5, dt));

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
    this.camera.setViewOffset(this.w, this.h, 0, this.shift, this.w, this.h);
  }

  private readonly probe = new THREE.Vector3();
  private moveTags(): void {
    for (const el of Array.from(this.tags.children) as HTMLElement[]) {
      const c = this.people.get(el.dataset.seat ?? '');
      if (!c || !c.root.visible) {
        el.style.visibility = 'hidden';
        continue;
      }
      this.probe.copy(c.root.position);
      this.probe.y += 1.95;
      this.probe.project(this.camera);
      const half = el.offsetWidth / 2 + 4;
      const x = clamp(((this.probe.x + 1) / 2) * this.w, half, this.w - half);
      const y = ((1 - this.probe.y) / 2) * this.h;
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
    }
    this.slow = { seen: 0, late: 0 };
  }

  portrait(seat: string, size: number): HTMLCanvasElement | null {
    const s = this.view?.seats.find((x) => x.id === seat);
    return s ? drawPortrait(this.renderer, this.kit, s.look, this.view?.rarest?.finale?.order[0] === seat, size) : null;
  }

  dispose(): void {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown', this.onPointer);
    this.canvas.removeEventListener('pointermove', this.onPointer);
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      for (const x of Array.isArray(m) ? m : m ? [m] : []) x.dispose();
    });
    this.crowd.dispose();
    this.bits.dispose();
    this.kit.dispose();
    this.renderer.dispose();
  }
}

function stars(): THREE.Points {
  const p: number[] = [];
  for (let i = 0; i < 160; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(90);
    p.push(v.x, v.y, v.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: '#a7a1e0', size: 2.4, sizeAttenuation: false }));
}
