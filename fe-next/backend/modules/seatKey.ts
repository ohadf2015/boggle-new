import { createHash, timingSafeEqual } from 'crypto';

interface GuestProof {
  guestTokenHash?: string | null;
  /** Missing when the page was opened before seats had keys. */
  seatKeyHash?: string | null;
}

const digest = (text: string) => createHash('sha256').update(text).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

export const hashSeatKey = (seatKey: string | null | undefined): string | null => (seatKey ? digest(seatKey).toString('hex') : null);

// Pages opened before seats had keys have only the token hash, which is also written to other records.
const TOKEN_HASH_PROVES_UNTIL = Date.UTC(2027, 0, 4);

export const tokenHashStillProves = (now: number): boolean => now < TOKEN_HASH_PROVES_UNTIL;

export function provesGuestSeat(seat: GuestProof, proof: GuestProof, now: number): boolean {
  if (seat.seatKeyHash) return !!proof.seatKeyHash && same(seat.seatKeyHash, proof.seatKeyHash);
  return tokenHashStillProves(now) && !!seat.guestTokenHash && !!proof.guestTokenHash && same(seat.guestTokenHash, proof.guestTokenHash);
}
