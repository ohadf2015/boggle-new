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
