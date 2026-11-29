import { isPartyGame } from './games';
import { rngFromBox, type RngBox } from './rngBox';
import type { PartyPlayer, PartyRoom } from './room.server';

type SimBlob = {
  rng?: () => number;
  rngBox?: RngBox;
  events?: unknown[];
};

function isPlayer(v: unknown): v is PartyPlayer {
  if (!v || typeof v !== 'object') return false;
  const p = v as Partial<PartyPlayer>;
  return typeof p.id === 'string' && typeof p.token === 'string' && typeof p.name === 'string' && typeof p.color === 'string' && typeof p.connected === 'boolean';
}

export function exportPartyRoom(room: PartyRoom): string {
  const sim = room.sim as SimBlob | null;
  const rest = sim ? (({ rng: _rng, ...data }) => data)(sim) : null;
  return JSON.stringify({ ...room, sim: rest });
}

function reviveSim(sim: unknown): PartyRoom['sim'] {
  if (!sim || typeof sim !== 'object') return null;
  const blob = sim as SimBlob;
  if (!blob.rngBox || typeof blob.rngBox.seed !== 'number' || !Number.isFinite(blob.rngBox.seed)) return null;
  const events = Array.isArray(blob.events) ? blob.events : [];
  return { ...blob, rng: rngFromBox(blob.rngBox), events } as unknown as PartyRoom['sim'];
}

export function importPartyRoom(raw: string): PartyRoom | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;
  const row = parsed as Partial<PartyRoom> & { sim?: unknown };
  if (typeof row.code !== 'string' || row.code.length < 4 || !isPartyGame(row.game)) return null;
  if (row.phase !== 'lobby' && row.phase !== 'playing' && row.phase !== 'podium') return null;
  if (typeof row.hostToken !== 'string' || !Array.isArray(row.players)) return null;
  const sim = row.sim == null ? null : reviveSim(row.sim);
  if (row.sim != null && !sim) return null;
  return {
    code: row.code,
    game: row.game,
    hostToken: row.hostToken,
    players: row.players.filter(isPlayer),
    phase: row.phase,
    seed: typeof row.seed === 'number' ? row.seed : 0,
    round: typeof row.round === 'number' ? row.round : 0,
    sim,
    touched: typeof row.touched === 'number' ? row.touched : 0,
    endedAt: typeof row.endedAt === 'number' ? row.endedAt : 0,
  };
}
