import type { ReactElement } from 'react';
import Avatar from '@/components/Avatar';
import type { PartyPlayer } from '@/lib/party';

export function PartyAvatar({ player, size }: { player: PartyPlayer; size: number }): ReactElement {
  return (
    <span className="block shrink-0 rounded-full border-neo" style={{ borderColor: player.color }} aria-hidden>
      <Avatar userId={player.avatarSeed ?? player.id} pixelSize={size} />
    </span>
  );
}
