import { createHash, timingSafeEqual } from 'crypto';

interface GuestProof {
  guestTokenHash?: string | null;
  /** Missing on a seat stored before seats had keys; null when the page that took it sent none. */
  seatKeyHash?: string | null;
}

const digest = (text: string) => createHash('sha256').update(text).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

export const hashSeatKey = (seatKey: string | null | undefined): string | null => (seatKey ? digest(seatKey).toString('hex') : null);

// Pages opened before seats had keys have only the token hash, which is also written to other records.
const TOKEN_HASH_PROVES_UNTIL = Date.UTC(2027, 0, 4);

export const tokenHashStillProves = (now: number): boolean => now < TOKEN_HASH_PROVES_UNTIL;

/** `reserved`: somebody else is on the seat right now, or it is the host's. A seat taken without a key is then not given out for its hash. */
export function provesGuestSeat(seat: GuestProof, proof: GuestProof, { now, reserved }: { now: number; reserved: boolean }): boolean {
  if (seat.seatKeyHash) return !!proof.seatKeyHash && same(seat.seatKeyHash, proof.seatKeyHash);
  if (!tokenHashStillProves(now) || (seat.seatKeyHash === null && reserved)) return false;
  return !!seat.guestTokenHash && !!proof.guestTokenHash && same(seat.guestTokenHash, proof.guestTokenHash);
}
