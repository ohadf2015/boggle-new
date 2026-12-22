/** Nothing a client sends reaches a room before it fits one of these. */
import { z } from 'zod';
import { EMOTES, GAMES, LOOK_COLORS, LOOK_HATS, type Action, type HelloRequest } from '../../shared/v2/types';

const look = z.object({
  color: z.number().int().min(0).max(LOOK_COLORS - 1),
  hat: z.number().int().min(0).max(LOOK_HATS - 1),
});
/** Tiles of the globe under one finger. */
const path = z.array(z.number().int().min(0).max(400)).max(12);
const spot = z.number().finite().min(-50).max(50);

const hello = z.object({
  code: z.string().max(8).optional(),
  name: z.string().max(60),
  look,
  lang: z.enum(['en', 'he']),
});

const action = z.discriminatedUnion('t', [
  z.object({ t: z.literal('ready'), on: z.boolean() }),
  z.object({ t: z.literal('bots'), n: z.number().int().min(0).max(8) }),
  z.object({ t: z.literal('look'), look }),
  z.object({ t: z.literal('name'), name: z.string().max(60) }),
  z.object({ t: z.literal('move'), x: spot, z: spot }),
  z.object({ t: z.literal('grab'), id: z.number().int() }),
  z.object({ t: z.literal('emote'), e: z.enum(EMOTES) }),
  z.object({ t: z.literal('typing'), n: z.number().int().min(0).max(40) }),
  z.object({ t: z.literal('answer'), word: z.string().max(40) }),
  z.object({ t: z.literal('game'), game: z.enum(GAMES) }),
  z.object({ t: z.literal('trace'), path }),
  z.object({ t: z.literal('swipe'), path }),
]);

export function readHello(raw: unknown): HelloRequest | null {
  const r = hello.safeParse(raw);
  return r.success ? (r.data as HelloRequest) : null;
}
export function readAction(raw: unknown): Action | null {
  const r = action.safeParse(raw);
  return r.success ? (r.data as Action) : null;
}
