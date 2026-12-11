'use client';

import { getLobbyEmote, type LobbyEmoteId } from '@/lib/lobby/lobbyEmotes';
import styles from './lobby.module.css';

/**
 * A reaction rising over the sender's seat. Mount it keyed by the emote's
 * nonce so a repeat replays. Transform/opacity only on a small element;
 * reduced motion shows the bubble still (lobby.module.css).
 * Decorative: the avatar's face change carries the same news.
 */
export function ReactionFloat({ emote }: { emote: LobbyEmoteId }) {
  const e = getLobbyEmote(emote);
  if (!e) return null;
  return (
    <span
      data-testid="reaction-float"
      aria-hidden="true"
      className={`pointer-events-none absolute -top-3 start-1/2 z-20 select-none text-[calc(var(--seat)*0.42)] leading-none drop-shadow-[2px_2px_0_rgb(0_0_0)] ${styles.reactionFloat}`}
    >
      {e.emoji}
    </span>
  );
}
