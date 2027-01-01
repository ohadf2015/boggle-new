import type { SupabaseClient } from '@supabase/supabase-js';
import { isPlaceholderName } from '@/lib/displayName';
import { listedWhenSignedOut } from '@/lib/leaderboard/signedOutScope';
import { resolveDisplayTitle } from '@/lib/titles/playerTitles';
import { isGeneratedName } from '@/utils/defaultPlayerNames';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { BadRequest } from '../holidayRoute.server';
import type { HolidayInput } from '../holidayRequest.server';
import { ARCADE_GAMES, isArcadeGame } from './games';
import { BOARD_SIZE, isBoardScope, rankBest, type BoardEntry, type BoardPayload, type BoardScope, type Ranked, type ScoreRow } from './board';

const TABLE = 'holiday_arcade_rounds';
/** Enough rows for every player's best in a season of a small game; the list keeps the top. */
const ROW_LIMIT = 5000;
const FRIEND_LIMIT = 200;
const BOARD_TTL_MS = 20_000;
const HIDDEN_TTL_MS = 10 * 60_000;

interface ProfileRow {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_config: CustomAvatarConfig | null;
  chosen_title: string | null;
  current_level: number | null;
}

let hidden: { at: number; ids: Promise<Set<string>> } | null = null;
const boards = new Map<string, { at: number; ranked: Promise<Ranked[]> }>();

export function resetArcadeBoardCacheForTests(): void {
  hidden = null;
  boards.clear();
}

/** Test and banned accounts never show and never take a place. */
function hiddenIds(supabase: SupabaseClient, now: number): Promise<Set<string>> {
  if (hidden && now - hidden.at < HIDDEN_TTL_MS) return hidden.ids;
  const ids = (async () => {
    const { data, error } = await supabase.from('profiles').select('id').or('is_test_account.eq.true,is_banned.eq.true');
    if (error) throw new Error(`profiles hidden: ${error.message}`);
    return new Set(((data as Array<{ id: string }> | null) ?? []).map((r) => r.id));
  })();
  hidden = { at: now, ids };
  ids.catch(() => {
    if (hidden?.ids === ids) hidden = null;
  });
  return ids;
}

async function friendIds(supabase: SupabaseClient, me: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('friends')
    .select('user_id, friend_id')
    .or(`user_id.eq.${me},friend_id.eq.${me}`)
    .eq('status', 'accepted')
    .limit(FRIEND_LIMIT);
  if (error) throw new Error(`friends: ${error.message}`);
  const out = new Set<string>([me]);
  for (const r of (data as Array<{ user_id: string; friend_id: string }> | null) ?? []) out.add(r.user_id === me ? r.friend_id : r.user_id);
  return [...out];
}

async function scoreRows(supabase: SupabaseClient, input: HolidayInput, game: string, scope: BoardScope, only: string[] | null): Promise<ScoreRow[]> {
  let q = supabase
    .from(TABLE)
    .select('user_id, score, finished_at')
    .eq('event_key', input.eventKey)
    .eq('game', game)
    .gt('score', 0);
  if (scope === 'today') q = q.eq('played_on', input.localDate);
  if (only) q = q.in('user_id', only);
  const { data, error } = await q.order('score', { ascending: false }).order('finished_at', { ascending: true }).limit(ROW_LIMIT);
  if (error) throw new Error(`${TABLE} board: ${error.message}`);
  return (data as ScoreRow[] | null) ?? [];
}

const shownName = (p: ProfileRow | undefined): string | null =>
  [p?.display_name, p?.username].find((n) => !isPlaceholderName(n) && !isGeneratedName(n))?.trim() ?? null;

export async function loadArcadeBoard(
  supabase: SupabaseClient,
  userId: string | null,
  input: HolidayInput,
  rawGame: unknown,
  rawScope: unknown,
  now: number = Date.now(),
): Promise<BoardPayload> {
  if (!isArcadeGame(rawGame) || ARCADE_GAMES[rawGame].holiday !== input.holiday) throw new BadRequest('Unknown arcade game');
  const game = rawGame;
  const scope: BoardScope = isBoardScope(rawScope) ? rawScope : 'season';
  if (scope === 'friends' && !userId) return { game, scope, players: 0, entries: [], you: null };

  let ranked: Ranked[];
  if (scope === 'friends') {
    const [ids, skip] = await Promise.all([friendIds(supabase, userId as string), hiddenIds(supabase, now)]);
    ranked = rankBest(await scoreRows(supabase, input, game, scope, ids), skip);
  } else {
    const key = `${input.eventKey}:${game}:${scope}:${scope === 'today' ? input.localDate : ''}`;
    const hit = boards.get(key);
    if (hit && now - hit.at < BOARD_TTL_MS) ranked = await hit.ranked;
    else {
      const p = Promise.all([scoreRows(supabase, input, game, scope, null), hiddenIds(supabase, now)]).then(([rows, skip]) => rankBest(rows, skip));
      boards.set(key, { at: now, ranked: p });
      p.catch(() => boards.delete(key));
      ranked = await p;
    }
  }

  const top = userId
    ? ranked.slice(0, BOARD_SIZE)
    : (await listedWhenSignedOut(supabase, ranked.slice(0, BOARD_SIZE * 3), (r) => r.id)).slice(0, BOARD_SIZE);
  const mine = userId ? ranked.findIndex((r) => r.id === userId) : -1;
  const ahead = mine > 0 ? ranked[mine - 1] : null;
  const ids = [...new Set([...top.map((r) => r.id), ...(ahead ? [ahead.id] : [])])];

  const profiles = new Map<string, ProfileRow>();
  if (ids.length) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, username, avatar_config, chosen_title, current_level')
      .in('id', ids);
    if (error) throw new Error(`profiles board: ${error.message}`);
    for (const p of (data as ProfileRow[] | null) ?? []) profiles.set(p.id, p);
  }

  const entries: BoardEntry[] = top.map((r, i) => {
    const p = profiles.get(r.id);
    return {
      id: r.id,
      rank: i + 1,
      score: r.score,
      name: shownName(p),
      avatar: p?.avatar_config ?? null,
      title: p ? resolveDisplayTitle({ chosenTitle: p.chosen_title, level: p.current_level }) : null,
    };
  });

  return {
    game,
    scope,
    players: ranked.length,
    entries,
    you:
      mine >= 0
        ? { rank: mine + 1, score: ranked[mine].score, ahead: ahead ? { name: shownName(profiles.get(ahead.id)), score: ahead.score } : null }
        : null,
  };
}
