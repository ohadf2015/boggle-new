/** What the games on a leaning board share: the board itself, a finger or the arrow keys on it, a hand that shows a word, and everybody watching from behind. */
import * as THREE from 'three';
import { CELLS, NEAR, SIDE } from '@/shared/v2/classic/board';
import type { PhaseName, RoomView } from '@/shared/v2/types';
import type { BoardKey } from '../hud/Keys';
import { Hand } from './hand';
import { race } from './race';
import type { Risers } from './risers';
import type { Backstage, Show } from './show';
import type { Shot } from './shots';
import { Swipe, type SwipeHooks } from './tower/Swipe';

/** One place with its gap, in stage units. */
export const STEP = 0.96;
export const HALF = (SIDE * STEP) / 2;
/** The board leans towards the players on their phones, like a display in a shop window. */
export const LEAN = 0.62;
export const AT = new THREE.Vector3(0, 2, 2.6);
/** Where the row of players stands: behind the far edge of the board. */
const RACE = { z: AT.z - HALF * Math.sin(LEAN) - 1.05, shelf: AT.y + HALF * Math.cos(LEAN) - 0.95, wide: 5.2 };
export const IDS: readonly number[] = Array.from({ length: CELLS }, (_, i) => i);

/** The letters on it. */
export interface LetterBoard {
  readonly root: THREE.Group;
  /** Light up these places in this order. */
  hold(ids: readonly number[], good: boolean, cursor?: number, tint?: string | null): void;
  /** Not a word. */
  refuse(ids: readonly number[]): void;
  /** Top of a place, on the stage. */
  where(i: number, out: THREE.Vector3): void;
  /** The place at this spot of the board, or -1. */
  at(x: number, y: number, middle: boolean): number;
  dispose(): void;
}

export abstract class BoardShow<B extends LetterBoard = LetterBoard> implements Show {
  readonly swipe: Swipe;
  protected readonly root = new THREE.Group();
  protected readonly table = new THREE.Group();
  protected readonly hand = new Hand(1.2);
  protected view: RoomView | null = null;
  protected t = 0;
  private shown = 0;
  private readonly ray = new THREE.Raycaster();
  private readonly plane = new THREE.Plane();
  private readonly hit = new THREE.Vector3();
  private readonly point = new THREE.Vector2();

  constructor(protected readonly on: Backstage, private readonly risers: Risers, hooks: SwipeHooks, protected readonly board: B) {
    this.table.add(board.root);
    this.table.position.copy(AT);
    this.table.rotation.x = -LEAN;
    this.root.add(this.table, this.hand.sprite);
    this.root.visible = false;
    on.scene.add(this.root);
    this.root.updateMatrixWorld(true);
    // Fingers point at the tops of the letters.
    board.root.localToWorld(this.hit.set(0, 0, 0.8));
    this.plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, Math.sin(LEAN), Math.cos(LEAN)), this.hit);
    this.swipe = new Swipe(hooks, (x, y, middle) => this.at(x, y, middle), (refused) => {
      this.shown = 0;
      board.hold(this.swipe.path, this.swipe.good, this.swipe.cursor);
      if (refused) board.refuse(refused);
    }, { cols: SIDE, rows: SIDE, near: NEAR });
  }

  protected abstract get playing(): boolean;
  /** A word to show me while I do nothing. */
  protected abstract get hint(): number[] | null;

  private at(px: number, py: number, middle: boolean): number {
    const r = this.on.canvas.getBoundingClientRect();
    this.ray.setFromCamera(this.point.set(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2), this.on.camera);
    const p = this.ray.ray.intersectPlane(this.plane, this.hit);
    if (!p) return -1;
    this.board.root.worldToLocal(p);
    return this.board.at(p.x, p.y, middle);
  }

  abstract enter(view: RoomView, before: PhaseName | null, elapsed: number, quick: boolean): void;
  abstract sync(view: RoomView): void;
  abstract tick(dt: number, t: number): void;
  abstract shot(view: RoomView, podium: boolean): Shot;

  /** The whole board with everybody behind it, a little closer while fingers have to hit the letters. */
  protected framed(sky: string): Shot {
    return { at: [0, 2.95, AT.z - 0.7], w: HALF + 0.5, h: this.playing ? 3.9 : 4.2, tilt: 25, sky, rate: 3.2 };
  }
  protected lineUp(view: RoomView, quick: boolean): void {
    race(this.on, this.risers, view, RACE, quick);
  }

  pointer(e: PointerEvent): void {
    if (this.playing) this.swipe.event(e);
  }
  key(k: BoardKey): void {
    if (this.playing) this.swipe.key(k);
  }

  /** The hand gives way as soon as there is a finger or a key. */
  protected guide(t: number): void {
    const hint = this.playing && !this.swipe.path.length && this.swipe.cursor < 0 && !this.swipe.sending ? this.hint : null;
    if (!hint) {
      if (this.shown) this.board.hold([], false, this.swipe.cursor);
      this.shown = 0;
      return this.hand.hide();
    }
    const held = this.hand.show(hint.length, t, (i, out) => this.board.where(hint[i], out));
    if (held !== this.shown) this.board.hold(hint.slice(0, held), held === hint.length);
    this.shown = held;
  }

  /** The podium needs the room. */
  protected vacate(): void {
    this.hand.hide();
    this.root.visible = false;
    this.on.ground.set(null);
  }
  leave(): void {
    this.swipe.drop();
    if (this.root.visible) this.vacate();
  }
  dispose(): void {
    this.board.dispose();
    this.hand.dispose();
  }
}
