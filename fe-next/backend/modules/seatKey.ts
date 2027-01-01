import { createHash, timingSafeEqual } from 'crypto';

interface GuestProof {
  guestTokenHash?: string | null;
  /** Unset on a seat stored before seats had keys; null on a later one whose page sent none. */
  seatKeyHash?: string | null;
}

const digest = (text: string) => createHash('sha256').update(text).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

export const hashSeatKey = (seatKey: string | null | undefined): string | null => (seatKey ? digest(seatKey).toString('hex') : null);

/** The token hash is also written to other records, so it only proves a seat from before keys. Drop that line once those rooms have ended. */
export function provesGuestSeat(seat: GuestProof, proof: GuestProof): boolean {
  if (seat.seatKeyHash) return !!proof.seatKeyHash && same(seat.seatKeyHash, proof.seatKeyHash);
  return seat.seatKeyHash === undefined && !!seat.guestTokenHash && !!proof.guestTokenHash && same(seat.guestTokenHash, proof.guestTokenHash);
}
