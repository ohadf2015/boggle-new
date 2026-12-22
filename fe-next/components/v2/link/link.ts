/** How a screen talks to its room. Two ways exist: over the network, or with the room inside this very page. */
import type { Action, Fx, HelloReply, HelloRequest, Result, RoomView } from '@/shared/v2/types';

export interface LinkEvents {
  /** Connected, for the first time or again: say hello now. */
  up: () => void;
  down: () => void;
  /** The server will not let this person in. */
  refused: () => void;
  view: (v: RoomView) => void;
  fx: (f: Fx[]) => void;
  moved: () => void;
}
export interface Link {
  hello: (req: HelloRequest) => Promise<HelloReply>;
  act: (a: Action) => Promise<Result>;
  leave: () => void;
  close: () => void;
}
export type Dial = (device: string, on: LinkEvents) => Link;
