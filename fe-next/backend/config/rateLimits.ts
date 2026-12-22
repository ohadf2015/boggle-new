/**
 * Rate limit configuration — per-action limits for Socket.IO events
 *
 * Action -> { points: max events, duration: window in seconds }
 */
export const RATE_LIMITS = {
  wordSubmit: { points: 5, duration: 1, description: 'Word submissions per second' },
  chatMessage: { points: 3, duration: 1, description: 'Chat messages per second' },
  emojiReaction: { points: 2, duration: 1, description: 'Emoji reactions per second' },
  lobbyEmote: { points: 2, duration: 1, description: 'Lobby face emotes per second' },
  roomCreate: { points: 1, duration: 10, description: 'Room creation per 10 seconds' },
  default: { points: 50, duration: 10, description: 'Default socket events per 10 seconds' },
  http: { points: 2400, duration: 60, description: 'HTTP API requests per minute (per IP, global). One student going from the join page into a live room makes about 21, and two classes of 40 can share one school IP. Hot endpoints (leaderboard GETs) are skipped entirely in httpRateLimitMiddleware.' },
  connection: { points: 300, duration: 60, description: 'Socket connections per IP per minute. A school is one IP: must stay above the 250 seats one address may hold (server/connectionGate.ts), so everyone it seats can come back after a deploy.' },
} as const;
