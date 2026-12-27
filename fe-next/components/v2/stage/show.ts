/** One game's part of the stage. The stage itself keeps what all games share: people, lobby, podium, camera. */
import type * as THREE from 'three';
import type { Fx, PhaseName, RoomView } from '@/shared/v2/types';
import type { Character } from './character';
import type { Ground } from './ground';
import type { Bits, Kit } from './kit';
import type { Shot } from './shots';

export interface Backstage {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  readonly kit: Kit;
  readonly bits: Bits;
  /** What boards stand on instead of the cake. */
  readonly ground: Ground;
  readonly people: ReadonlyMap<string, Character>;
  /** Prefers less motion. */
  readonly quiet: boolean;
  shake(power: number): void;
}

export interface Show {
  /** The room moved on to another step. `quick`: we just came in, so skip the entrances. */
  enter(view: RoomView, before: PhaseName | null, elapsed: number, quick: boolean): void;
  /** Same step, newer room. */
  sync(view: RoomView): void;
  fx?(f: Fx, me: string): void;
  tick(dt: number, t: number): void;
  shot(view: RoomView, podium: boolean): Shot;
  /** Where the name of this person floats, or false when it is out of sight. */
  head?(id: string, out: THREE.Vector3): boolean;
  pointer?(e: PointerEvent): void;
  /** The game is over, or another one starts: give everything back. */
  leave(): void;
  dispose(): void;
}
