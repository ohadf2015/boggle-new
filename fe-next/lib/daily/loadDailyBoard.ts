import { createHmac, randomBytes } from 'node:crypto';
import { attachTitles, type TitleMeta } from './attachTitles';
import type { SupabaseClient } from '@supabase/supabase-js';
import { scopeDailyBoard } from '@/lib/connections/dailyBoard';
import { listedWhenSignedOut } from '@/lib/leaderboard/signedOutScope';
import { rankDailyBoard, type MergeInput, type RankedBoardRow } from './mergeDailyLeaderboard';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';

/** Generous per-mode read: prod peaks at ~70 rows a day, and ordering keeps the cut honest. */
export const PER_MODE_CAP = 500;
const CACHE_TTL_MS = 15_000;
/** A caller missing from the board forces a re-read, at most this often (bounds guests who never played). */
const MISSING_CALLER_REFRESH_MS = 2_000;

const IDENTITY = 'player_id, guest_fingerprint, display_name, language';

/* Word Hunt and Word Wheel read their LEADERBOARD VIEW (keeps identity and joins custom_avatar
   off the profile). Connections reads its base table: its public view strips
   identity, so rows could not be attributed to a player. */
const SOURCES: Array<{ mode: MergeInput['mode']; table: string; metric: string; columns: string; doneAt: string }> = [
  { mode: 'word-hunt', table: 'daily_word_hunt_leaderboard', metric: 'efficiency_score', doneAt: 'completed_at', columns: `${IDENTITY}, custom_avatar, country_code, completed_at, efficiency_score` },
  // Blast 3D fills the same place in the day: a player with both keeps the better one.
  { mode: 'word-hunt', table: 'daily_blast_leaderboard', metric: 'points', doneAt: 'completed_at', columns: `${IDENTITY}, custom_avatar, country_code, completed_at, points` },
  { mode: 'word-wheel', table: 'daily_word_wheel_leaderboard', metric: 'score', doneAt: 'completed_at', columns: `${IDENTITY}, custom_avatar, country_code, completed_at, score` },
  { mode: 'connections', table: 'connections_daily_scores', metric: 'score', doneAt: 'updated_at', columns: `${IDENTITY}, updated_at, score` },
];

/** Side lookups (test accounts, friends) never hold the board: past this they fail open. */
const SIDE_LOOKUP_TIMEOUT_MS = 1_000;

type Row = Record<string, unknown>;
type ProfileMeta = TitleMeta & { avatar_config?: CustomAvatarConfig | null };

function failOpen<T>(work: PromiseLike<T>, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((resolve) => { timer = setTimeout(() => resolve(fallback), SIDE_LOOKUP_TIMEOUT_MS); });
  return Promise.race([Promise.resolve(work).catch(() => fallback), timeout]).finally(() => clearTimeout(timer));
}
const cache = new Map<string, { at: number; ranked: RankedBoardRow[] }>();

export function __resetDailyBoardCache(): void {
  cache.clear();
}

/**
 * The identity-bearing ranked board for one day, cached briefly per date+lang.
 * A caller missing from the cached board (they may have just finished) forces a
 * fresh read once the cached copy is a couple of seconds old.
 */
export async function loadRankedDailyBoard(
  admin: SupabaseClient,
  date: string,
  lang: string,
  caller: string | null,
  { fresh = false }: { fresh?: boolean } = {},
): Promise<RankedBoardRow[]> {
  const cacheKey = `${date}:${lang}`;
  const hit = fresh ? undefined : cache.get(cacheKey);
  const age = hit ? Date.now() - hit.at : Infinity;
  const callerMissing = !!caller && !hit?.ranked.some((r) => r.identity === caller);
  if (hit && age < CACHE_TTL_MS && !(callerMissing && age >= MISSING_CALLER_REFRESH_MS)) {
    return hit.ranked;
  }

  const settled = await Promise.allSettled(SOURCES.map(({ mode, table, columns, metric }) => {
    let q = admin.from(table).select(columns).eq('puzzle_date', date);
    // Pyramid-day Connections runs score on another scale and rank only among themselves.
    if (mode === 'connections') q = scopeDailyBoard(q, date, null);
    return (lang === 'all' ? q : q.eq('language', lang))
      .order(metric, { ascending: false })
      .limit(PER_MODE_CAP);
  }));

  // One mode failing must not blank the whole board — the others still stand.
  const inputs: MergeInput[] = SOURCES.map((src, i) => {
    const r = settled[i];
    const rows = r.status === 'fulfilled' && Array.isArray(r.value?.data) ? (r.value.data as unknown as Row[]) : [];
    return {
      mode: src.mode,
      rows: rows.map((row) => ({
        ...row,
        completed_at: typeof row[src.doneAt] === 'string' ? (row[src.doneAt] as string) : null,
        value: typeof row[src.metric] === 'number' ? (row[src.metric] as number) : 0,
      })),
    };
  });

  const meta = await profileMeta(admin, inputs);
  const ranked = rankDailyBoard(inputs, { excludePlayerIds: meta.testIds });
  attachTitles(ranked, meta.titles);
  for (const r of ranked) {
    const id = r.identity.slice(2);
    r.customAvatar ??= resolveAvatarConfig(meta.titles.get(id)?.avatar_config, id);
  }
  cache.set(cacheKey, { at: Date.now(), ranked });
  return ranked;
}

const signedOutBoards = new WeakMap<RankedBoardRow[], Promise<RankedBoardRow[]>>();

/** The same board as signed-out visitors see it, numbered again. Kept for as long as the board it came from is cached. */
export function signedOutDailyBoard(admin: SupabaseClient, ranked: RankedBoardRow[]): Promise<RankedBoardRow[]> {
  const known = signedOutBoards.get(ranked);
  if (known) return known;
  const board = listedWhenSignedOut(admin, ranked, (r) => (r.identity.startsWith('u:') ? r.identity.slice(2) : null))
    .then((rows) => rows.map((r, i) => ({ ...r, rank: i + 1 })));
  signedOutBoards.set(ranked, board);
  board.catch(() => signedOutBoards.delete(ranked));
  return board;
}

/** Test accounts to leave off the board, and every signed-in player's title, in one profiles read. */
async function profileMeta(admin: SupabaseClient, inputs: MergeInput[]): Promise<{ testIds: Set<string>; titles: Map<string, ProfileMeta> }> {
  const empty = { testIds: new Set<string>(), titles: new Map<string, ProfileMeta>() };
  const ids = new Set<string>();
  for (const { rows } of inputs) for (const r of rows) if (r.player_id) ids.add(r.player_id);
  if (ids.size === 0) return empty;
  type Meta = ProfileMeta & { id: string; is_test_account: boolean | null };
  return failOpen(
    admin.from('profiles').select('id, is_test_account, chosen_title, current_level, avatar_config').in('id', Array.from(ids))
      .then(({ data }) => {
        const out = { testIds: new Set<string>(), titles: new Map<string, ProfileMeta>() };
        for (const p of (data ?? []) as Meta[]) {
          if (p.is_test_account) out.testIds.add(p.id);
          else out.titles.set(p.id, p);
        }
        return out;
      }),
    empty,
  );
}

/** Group keys (`u:<id>`) of the user's accepted friends, either direction. */
export async function friendIdentities(admin: SupabaseClient, userId: string): Promise<Set<string>> {
  return failOpen(
    admin
      .from('friends')
      .select('user_id, friend_id')
      .eq('status', 'accepted')
      .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
      .then(({ data }) => new Set((data ?? []).map((f: { user_id: string; friend_id: string }) =>
        `u:${f.user_id === userId ? f.friend_id : f.user_id}`))),
    new Set<string>(),
  );
}

const KEY_SECRET = process.env.SUPABASE_JWT_SECRET || randomBytes(32).toString('hex');

/** Opaque, per-day row key: stable across polls, unlinkable across days, reveals no id. */
export function opaqueRowKey(date: string): (identity: string) => string {
  return (identity) => createHmac('sha256', KEY_SECRET).update(`${date}|${identity}`).digest('base64url').slice(0, 16);
}
