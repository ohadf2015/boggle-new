/** World Clash on the stage: everybody on one globe of letters, and the finger that spells on it. */
import * as THREE from 'three';
import { TILES, tileNear } from '@/shared/v2/globe/grid';
import { sideAt } from '@/shared/v2/globe/types';
import { COUNT_BEAT_MS, COUNT_LEAD_MS } from '@/shared/v2/timing';
import type { Fx, PhaseName, RoomView } from '@/shared/v2/types';
import { buzz, sfx } from '../../sound';
import type { Character } from '../character';
import { PARTY, SKINS, clamp, ease, lerp } from '../kit';
import { Sun, mirror } from '../light';
import { snapshot } from '../portrait';
import { SKY, finaleShot, type Shot } from '../shots';
import type { Backstage, Show } from '../show';
import { Hand } from '../hand';
import { Finger, type Spelling } from './Finger';
import { Planet } from './Planet';

/** Size of the globe on the stage, and of the people on it. */
const R = 3.2;
const PERSON = 0.125;
/** High above the cake while people play; behind the podium when they celebrate. */
export const SKY_SPOT = new THREE.Vector3(0, 30, 0);
const PODIUM_SPOT = new THREE.Vector3(0, 3.4, -8.5);
const AWAY_SPOT = new THREE.Vector3(0, 26, -22);
/** The wave runs this fast over the tiles of a word. */
const WAVE_MS = 75;
/** People walk one tile in this many seconds. */
const STRIDE = 0.12;

interface Walker {
  c: Character;
  mount: THREE.Group;
  /** Where they are, as a direction from the middle of the globe. */
  at: THREE.Vector3;
  /** Spots still to visit. */
  route: { to: THREE.Vector3; ground: number }[];
  left: number;
  ground: number;
}

export type { Spelling };
export interface GlobeHooks {
  onTrace: (path: number[]) => Promise<boolean>;
  onSwipe: (path: number[]) => Promise<string | null>;
  /** What is under my finger now, or why it did not count. */
  onSpell: (s: Spelling) => void;
}

export class GlobeShow implements Show {
  readonly planet: Planet;
  private readonly finger: Finger;
  private readonly walkers = new Map<string, Walker>();
  private view: RoomView | null = null;
  private t = 0;
  private yaw = 0;
  private pitch = 0.1;
  private spinYaw = 0;
  private spinPitch = 0;
  private steerX = 0;
  private steerY = 0;
  private goal: THREE.Vector3 | null = null;
  private counted = -1;
  private podium = true;
  private readonly delay = new Map<number, number>();
  private readonly traces = new Map<string, number[]>();

  private readonly hand = new Hand(0.62);
  private readonly spot = new THREE.Vector3();
  private readonly eye = new THREE.Vector3();

  constructor(private readonly on: Backstage, hooks: GlobeHooks) {
    this.planet = new Planet(on.kit);
    this.planet.root.scale.setScalar(R);
    this.planet.root.position.copy(SKY_SPOT);
    this.planet.root.visible = false;
    on.scene.add(this.planet.root, this.hand.sprite);
    this.finger = new Finger(on, this.planet, hooks, {
      turn: (dx, dy) => this.spin(dx, dy),
      roll: (dx, dy) => {
        this.yaw += dx;
        this.pitch = clamp(this.pitch + dy, -1.15, 1.15);
      },
      changed: () => this.paint(),
      show: (i) => this.lookAt(this.planet.at[i]),
      worth: (i) => this.worth(i),
    });
  }

  private get playing(): boolean {
    return this.view?.phase.name === 'grab';
  }

  /* ---------- the room ---------- */

  enter(view: RoomView, before: PhaseName | null, elapsed: number, quick: boolean): void {
    this.view = view;
    const { name } = view.phase;
    this.planet.root.visible = true;
    this.finger.drop();
    this.traces.clear();
    if (name === 'countdown' || quick) this.planet.root.position.copy(name === 'finale' ? PODIUM_SPOT : SKY_SPOT);
    if (name === 'finale') {
      this.goal = null;
      this.getOff();
    }
    this.sync(view);
    if (name === 'countdown' || (name === 'grab' && before !== 'countdown')) this.faceHome();
    if (name === 'grab' && before === 'countdown') {
      sfx.win();
      this.on.shake(0.5);
    }
    if (name === 'count') {
      this.counted = Math.floor((elapsed - COUNT_LEAD_MS) / COUNT_BEAT_MS);
      this.countStartedAt = this.t - elapsed / 1000;
      for (const w of this.walkers.values()) w.c.mood('oh');
    }
  }

  sync(view: RoomView): void {
    this.view = view;
    const g = view.globe;
    if (!g) return;
    const colorOf = new Map(view.seats.map((s) => [s.id, SKINS[s.look.color]]));
    for (let i = 0; i < TILES.length; i++) {
      const owner = g.sides[sideAt(g.own, i)];
      const wait = this.delay.get(i);
      this.planet.set(i, (owner && colorOf.get(owner)) || null, g.letters[i], this.t + (wait ?? 0));
    }
    this.delay.clear();
    this.planet.starAt = view.phase.name === 'count' || view.phase.name === 'finale' ? null : g.star;
    this.finger.check(g.letters, g.hint);
    if (view.phase.name !== 'finale') this.board(view);
    this.paint();
  }

  fx(f: Fx, me: string): void {
    if (f.k === 'trace') {
      if (f.id === me) return;
      if (f.path.length) this.traces.set(f.id, f.path);
      else this.traces.delete(f.id);
      this.paint();
      return;
    }
    if (f.k !== 'claim' || !this.view) return;
    f.path.forEach((i, k) => this.delay.set(i, (k * WAVE_MS) / 1000));
    f.more.forEach((i, k) => this.delay.set(i, ((f.path.length + 1) * WAVE_MS + k * 28) / 1000));
    this.walk(f.id, f.path);
    if (f.id === me) {
      f.path.forEach((_, k) => setTimeout(() => sfx.claim(k + (f.path.length > 4 ? 2 : 0)), k * WAVE_MS));
      buzz(f.path.map(() => 12));
      if (f.more.length || f.star) setTimeout(() => { sfx.boom(); this.on.shake(f.star ? 0.8 : 0.5); }, f.path.length * WAVE_MS);
    } else {
      this.finger.robbed([...f.path, ...f.more]);
      const mine = this.lost(f, me);
      if (mine) buzz([20, 40, 20]);
    }
  }

  /** How much of this claim was my land until now. */
  private lost(f: Extract<Fx, { k: 'claim' }>, me: string): number {
    const g = this.view?.globe;
    if (!g) return 0;
    const side = g.sides.indexOf(me);
    return [...f.path, ...f.more].filter((i) => sideAt(g.own, i) === side).length;
  }

  /** What fingers do to the tiles: mine first, then everybody else's. */
  private paint(): void {
    const { view } = this;
    if (!view) return;
    const held = new Map<number, { color: string; lift: number }>();
    for (const [id, path] of this.traces) {
      const seat = view.seats.find((s) => s.id === id);
      if (seat) for (const i of path) held.set(i, { color: SKINS[seat.look.color], lift: 0.07 });
    }
    for (const i of this.finger.path) held.set(i, { color: this.finger.good ? '#bfff00' : '#2fe0f5', lift: 0.15 });
    this.planet.focus([...this.finger.path]);
    for (let i = 0; i < TILES.length; i++) this.planet.hold(i, held.get(i) ?? null);
  }

  /* ---------- people on the globe ---------- */

  private board(view: RoomView): void {
    const g = view.globe!;
    for (const [id, w] of this.walkers) if (!view.seats.some((s) => s.id === id)) this.off(id, w);
    view.seats.forEach((s) => {
      const c = this.on.people.get(s.id);
      if (!c || s.waiting || this.walkers.has(s.id)) return;
      const side = g.sides.indexOf(s.id);
      // They start in the middle of the land they hold.
      const land = this.landOf(s.id);
      const mid = land.reduce((v, i) => v.add(this.planet.at[i]), new THREE.Vector3());
      const spot = tileNear((mid.lengthSq() ? mid.normalize() : mid.set(0, 0, 1)).toArray());
      const mount = new THREE.Group();
      mount.scale.setScalar(PERSON);
      this.planet.ball.add(mount);
      mount.add(c.root);
      c.root.rotation.set(0, 0, 0);
      c.floor = 0;
      c.dancing = false;
      c.facing = 0;
      c.mood('smile');
      c.dropIn(0, 0);
      this.walkers.set(s.id, { c, mount, at: this.stand(spot, side), route: [], left: 0, ground: spot });
    });
  }

  /** People stand on a corner of a tile, so they never hide its letter. */
  private stand(tile: number, side: number): THREE.Vector3 {
    const { corners } = TILES[tile];
    return new THREE.Vector3(...corners[Math.max(0, side) % corners.length]);
  }

  private walk(id: string, path: number[]): void {
    const w = this.walkers.get(id);
    if (!w) return;
    const side = this.view!.globe!.sides.indexOf(id);
    const last = path[path.length - 1];
    w.at.copy(this.planet.at[path[0]]);
    w.ground = path[0];
    w.c.hop(5);
    w.route = [...path.slice(1).map((i) => ({ to: this.planet.at[i], ground: i })), { to: this.stand(last, side), ground: last }];
    w.left = STRIDE;
  }

  private off(id: string, w: Walker): void {
    this.planet.ball.remove(w.mount);
    this.walkers.delete(id);
  }

  /** Back to the cake. */
  private getOff(): void {
    for (const [id, w] of this.walkers) {
      this.on.scene.add(w.c.root);
      w.c.root.rotation.set(0, 0, 0);
      this.off(id, w);
    }
  }

  private readonly m = new THREE.Matrix4();
  private readonly x = new THREE.Vector3();
  private readonly y = new THREE.Vector3();
  private readonly z = new THREE.Vector3();
  private readonly inv = new THREE.Quaternion();

  private movePeople(dt: number): void {
    this.inv.copy(this.planet.ball.quaternion).invert();
    for (const w of this.walkers.values()) {
      const next = w.route[0];
      if (next) {
        w.left -= dt;
        w.at.lerp(next.to, clamp(dt / Math.max(dt, w.left + dt), 0, 1)).normalize();
        w.c.hop(2.4);
        if (w.left <= 0) {
          w.at.copy(next.to);
          w.ground = next.ground;
          w.route.shift();
          w.left = STRIDE;
        }
      }
      // Halfway between standing on the ground and standing up on the screen: faces stay in sight everywhere.
      this.y.set(0, 1, 0).applyQuaternion(this.inv).multiplyScalar(0.9).add(w.at).normalize();
      this.z.set(0, 0, 1).applyQuaternion(this.inv);
      this.z.addScaledVector(this.y, -this.z.dot(this.y)).normalize();
      this.x.crossVectors(this.y, this.z);
      w.mount.quaternion.setFromRotationMatrix(this.m.makeBasis(this.x, this.y, this.z));
      w.mount.position.copy(w.at).multiplyScalar(this.planet.ground(w.ground));
    }
  }

  head(id: string, out: THREE.Vector3): boolean {
    const w = this.walkers.get(id);
    if (!w) return false;
    out.copy(w.at).applyQuaternion(this.planet.ball.quaternion);
    if (out.z < 0.12) return false;
    out.set(0, 1.95, 0);
    w.mount.localToWorld(out);
    return true;
  }

  /* ---------- turning ---------- */

  pointer(e: PointerEvent): void {
    if (this.playing) this.finger.event(e);
  }

  /** Pixels a finger moved outside the letters. */
  spin(dx: number, dy: number): void {
    // One to one: the spot under the finger stays under it.
    const k = 1 / Math.max(1, this.radius());
    this.goal = null;
    this.spinYaw = dx * k;
    this.spinPitch = dy * k;
    this.yaw += this.spinYaw;
    this.pitch = clamp(this.pitch + this.spinPitch, -1.15, 1.15);
  }

  /** The globe's radius on the screen, in pixels. */
  private radius(): number {
    const { camera, canvas } = this.on;
    return (R / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.distanceTo(this.planet.root.position))) * (canvas.clientHeight / 2);
  }

  /** Held arrows, on the screen or on a keyboard: -1, 0 or 1 each way. */
  steer(x: number, y: number): void {
    this.steerX = x;
    this.steerY = y;
    if (x || y) this.goal = null;
  }
  key(k: Parameters<Finger['key']>[0]): void {
    if (this.playing) this.finger.key(k);
  }
  /** A typed word goes where it wins land, and close to what we see. */
  private worth(i: number): number {
    const g = this.view!.globe!;
    return (g.sides[sideAt(g.own, i)] === this.view!.you ? 0 : 1) + (i === g.star ? 3 : 0) + this.x.copy(this.planet.at[i]).applyQuaternion(this.planet.ball.quaternion).z * 0.6;
  }

  /** Turn until this point faces us. */
  private lookAt(v: THREE.Vector3): void {
    this.goal = v.clone().normalize();
  }
  private faceHome(): void {
    const w = this.view && this.walkers.get(this.view.you);
    if (w) this.lookAt(w.at);
  }
  face(tile: number): void {
    this.lookAt(this.planet.at[tile]);
  }
  /** Is the star somewhere on the side we see? */
  get starInSight(): boolean {
    const { starAt } = this.planet;
    return starAt !== null && this.x.copy(this.planet.at[starAt]).applyQuaternion(this.planet.ball.quaternion).z > 0.35;
  }

  private turn(dt: number): void {
    if (this.steerX || this.steerY) {
      // Speeds up over a moment and coasts out once the key goes up.
      this.spinYaw = lerp(this.spinYaw, -this.steerX * 1.9 * dt, ease(9, dt));
      this.spinPitch = lerp(this.spinPitch, this.steerY * 1.5 * dt, ease(9, dt));
    }
    if (this.goal) {
      const yaw = -Math.atan2(this.goal.x, this.goal.z);
      const pitch = clamp(Math.asin(this.goal.y), -1.15, 1.15);
      const d = Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw));
      const k = ease(4.5, dt);
      this.yaw += d * k;
      this.pitch = lerp(this.pitch, pitch, k);
      this.spinYaw = this.spinPitch = 0;
      if (Math.abs(d) < 0.01 && Math.abs(pitch - this.pitch) < 0.01) this.goal = null;
    } else if (this.view?.phase.name === 'finale' || this.view?.phase.name === 'countdown') {
      this.yaw += dt * (this.on.quiet ? 0.04 : this.view.phase.name === 'finale' ? 0.35 : 0);
    } else if (!this.finger.turning) {
      this.yaw += this.spinYaw;
      this.pitch = clamp(this.pitch + this.spinPitch, -1.15, 1.15);
      const slow = 0.02 ** dt;
      this.spinYaw *= slow;
      this.spinPitch *= slow;
    }
    this.planet.ball.quaternion.setFromAxisAngle(this.x.set(1, 0, 0), this.pitch).multiply(this.inv.setFromAxisAngle(this.y.set(0, 1, 0), this.yaw));
  }

  /* ---------- the count ---------- */

  private countStartedAt = 0;
  private count(): void {
    const rows = this.view?.globe?.count;
    if (!rows || this.view!.phase.name !== 'count') return;
    const now = Math.floor(((this.t - this.countStartedAt) * 1000 - COUNT_LEAD_MS) / COUNT_BEAT_MS);
    if (now <= this.counted) return;
    this.counted = now;
    const row = rows[now];
    if (!row) return;
    const land = this.landOf(row.seat);
    const best = now === rows.length - 1;
    land.forEach((i) => this.planet.raise(i, best ? 0.2 : 0.09));
    const mid = land.reduce((v, i) => v.add(this.planet.at[i]), new THREE.Vector3());
    if (mid.lengthSq() > 0.01) this.lookAt(mid);
    const w = this.walkers.get(row.seat);
    if (w && land.length) {
      // They come to the middle of what they won.
      const spot = tileNear((mid.lengthSq() ? mid.clone().normalize() : w.at).toArray());
      w.route = [{ to: this.stand(spot, 0), ground: spot }];
      w.left = 0.45;
    }
    const c = w?.c;
    c?.mood('joy');
    if (c && best) c.dancing = true;
    sfx.call(rows.length - 1 - now);
    if (best) {
      sfx.boom();
      sfx.win();
      buzz([30, 40, 30, 40, 120]);
      this.on.shake(0.8);
      const p = this.planet.root.position;
      for (let k = -1; k <= 1; k++) this.on.bits.burst({ x: p.x + k * 2, y: p.y + 1, z: p.z + R + 0.4 }, PARTY, 40, 6, -5, 1.8);
    } else buzz(25);
  }

  /* ---------- every frame ---------- */

  private where(tile: number, out: THREE.Vector3): void {
    out.set(...(TILES[tile].at as [number, number, number])).multiplyScalar(1.05);
    this.planet.root.localToWorld(out);
  }

  /** Shows a first word on tiles that face the player; it gives way to a finger. */
  private guide(t: number): void {
    const hint = this.playing && !this.finger.path.length ? this.view?.globe?.hint : null;
    const faces = (i: number) => {
      this.where(i, this.spot);
      this.eye.copy(this.on.camera.position).sub(this.planet.root.position).normalize();
      return this.spot.sub(this.planet.root.position).normalize().dot(this.eye) > 0.3;
    };
    if (!hint?.every(faces)) return this.hand.hide();
    this.hand.show(hint.length, t, (i, out) => this.where(hint[i], out));
  }

  tick(dt: number, t: number): void {
    this.guide(t);
    this.t = t;
    const { root } = this.planet;
    if (!root.visible) return;
    // Behind the podium first; then it floats off, so the floor is free for the next lobby.
    if (this.view?.phase.name === 'finale') root.position.lerp(this.podium ? PODIUM_SPOT : AWAY_SPOT, ease(this.podium ? 2 : 1.2, dt));
    this.finger.tick(dt, t);
    this.turn(dt);
    this.count();
    root.updateMatrixWorld();
    this.planet.tick(dt, t, (i) => this.flipped(i));
    this.movePeople(dt);
  }

  private readonly puff = new THREE.Vector3();
  private flipped(i: number): void {
    this.puff.copy(this.planet.at[i]).applyQuaternion(this.planet.ball.quaternion);
    if (this.puff.z < 0.15) return;
    this.puff.multiplyScalar(R * 1.1).add(this.planet.root.position);
    this.on.bits.burst(this.puff, [this.planet.faces[i].owner ?? '#ffffff', '#ffffff'], 5, 2.6, -4);
  }

  shot(view: RoomView, podium: boolean): Shot {
    this.podium = podium;
    const { name } = view.phase;
    if (name === 'finale') {
      return finaleShot(podium);
    }
    const size = R * (name === 'grab' ? 1.09 : 1.22);
    return { at: SKY_SPOT.toArray(), w: size, h: size * 1.04, tilt: 0, sky: SKY[name], rate: name === 'countdown' ? 2.4 : 3.5 };
  }

  /** Only the globe, turned so that this person's land shows. */
  picture(renderer: THREE.WebGLRenderer, seat: string, size: number): HTMLCanvasElement {
    const { root, ball } = this.planet;
    const parent = root.parent;
    const place = root.position.clone();
    const turned = ball.quaternion.clone();
    const land = this.landOf(seat);
    this.planet.settle(land);
    const mid = land.reduce((v, i) => v.add(this.planet.at[i]), new THREE.Vector3());
    if (mid.lengthSq() > 0.01) {
      mid.normalize();
      ball.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.asin(mid.y)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(mid.x, mid.z)));
    }
    const scene = new THREE.Scene();
    mirror(scene, this.on.kit);
    const sun = new Sun();
    scene.add(sun.sky, sun.light, sun.light.target, root);
    root.position.set(0, 0, 0);
    this.planet.tick(0.016, this.t, () => {});
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    cam.position.set(0, 0, (R * 1.19) / Math.sin(THREE.MathUtils.degToRad(15)));
    const cv = snapshot(renderer, scene, cam, size);
    sun.light.dispose();
    root.position.copy(place);
    ball.quaternion.copy(turned);
    parent?.add(root);
    return cv;
  }

  private landOf(seat: string): number[] {
    const g = this.view?.globe;
    const side = g?.sides.indexOf(seat) ?? -1;
    return side < 0 ? [] : TILES.flatMap((_, i) => (sideAt(g!.own, i) === side ? [i] : []));
  }

  leave(): void {
    this.hand.hide();
    this.getOff();
    this.finger.drop();
    this.planet.root.visible = false;
    for (let i = 0; i < TILES.length; i++) this.planet.raise(i, 0);
  }

  dispose(): void {
    this.hand.dispose();
    this.planet.dispose();
  }
}
