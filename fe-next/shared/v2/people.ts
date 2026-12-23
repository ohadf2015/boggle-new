/** What people type and pick about themselves, made safe to show to others. */
import { LOOK_COLORS, LOOK_HATS, NAME_MAX, type Look } from './types';

export function cleanName(name: string): string {
  // Direction marks and control characters could scramble other people's boards.
  const clean = String(name ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  return [...clean].slice(0, NAME_MAX).join('') || 'Player';
}

export function cleanLook(look: Look | undefined): Look {
  const wrap = (v: unknown, max: number) => (Number.isInteger(v) ? (((v as number) % max) + max) % max : 0);
  return { color: wrap(look?.color, LOOK_COLORS), hat: wrap(look?.hat, LOOK_HATS) };
}

/** Two people called Noa become Noa and Noa 2, so nobody mixes them up on the board. */
export function freeName(name: string, others: readonly { name: string }[]): string {
  const taken = new Set(others.map((s) => s.name));
  if (!taken.has(name)) return name;
  for (let i = 2; ; i++) if (!taken.has(`${name} ${i}`)) return `${name} ${i}`;
}

/** Eight colours, eight seats: a newcomer gets a free one if theirs is taken. */
export function freeColor(look: Look, others: readonly { look: Look }[]): Look {
  const taken = new Set(others.map((s) => s.look.color));
  for (let i = 0; i < LOOK_COLORS; i++) {
    const color = (look.color + i) % LOOK_COLORS;
    if (!taken.has(color)) return { ...look, color };
  }
  return look;
}
