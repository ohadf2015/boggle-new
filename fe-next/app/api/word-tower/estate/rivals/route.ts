import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { getSupabaseAdmin } from '@/lib/email';
import { captureApiError } from '@/utils/sentry';
import { rivalDeps } from '@/lib/rivals/rivalDeps';
import { utcDateKey } from '@/lib/wordTower/dailySeed';
import {
  type Db,
  ESTATES,
  ESTATE_COLS,
  RAIDS,
  loadOrCreateEstate,
  profilesByIds,
  rowToEstate,
  wreckedToday,
} from '@/lib/wordTowerV2/estateServer';

export const runtime = 'nodejs';

/**
 * GET /api/word-tower/estate/rivals — 3 estates nearest yours (same district,
 * closest best_m; topped up from other districts when yours is quiet) plus the
 * revenge list: players who raided you and haven't been hit back.
 * Test accounts are NOT filtered — QA accounts must be able to find each other.
 * Every rival carries `userId` (Avatar renders a skeleton forever without it).
 */
const RIVALS = 3;
const REVENGE = 5;
/** A ruin stays on a tower for this long — long enough that everyone who battled it sees it. */
const RUIN_WINDOW_MS = 72 * 3_600_000;
const RUIN_NAMES = 2;
type Row = Record<string, unknown>;

async function rows(q: PromiseLike<{ data: unknown; error: unknown }>): Promise<Row[]> {
  const { data, error } = await q;
  if (error) throw error;
  return (data as Row[] | null) ?? [];
}

/** `list` without players who are not shown to me: blocked either way, or kept away from strangers. */
async function shown(db: Db, me: string, list: Row[], idOf: (r: Row) => string): Promise<Row[]> {
  const ids = [...new Set(list.map(idOf))].filter((id) => id !== me);
  if (ids.length === 0) return list;
  const left = new Set(await rivalDeps(db).excludedIds(me, ids));
  return list.filter((r) => !left.has(idOf(r)));
}
const playerOf = (r: Row) => String(r.player_id);
const attackerOf = (r: Row) => String(r.attacker_id);

async function nearest(db: Db, me: string, district: number, bestM: number, wrecked: Set<string>): Promise<Row[]> {
  // PostgREST can't ORDER BY abs(best_m - x): take the closest few above and below, merge.
  const [up, down] = await Promise.all([
    rows(db.from(ESTATES).select(ESTATE_COLS).eq('district', district).neq('player_id', me).gte('best_m', bestM).order('best_m', { ascending: true }).limit(RIVALS * 4)),
    rows(db.from(ESTATES).select(ESTATE_COLS).eq('district', district).neq('player_id', me).lt('best_m', bestM).order('best_m', { ascending: false }).limit(RIVALS * 4)),
  ]);
  const picked = (await shown(db, me, [...up, ...down], playerOf))
    .map((r, i) => ({ r, d: Math.abs(Number(r.best_m) - bestM), i }))
    // Rivals already hit today go last, so a player with balls left still has a target.
    .sort((a, b) => Number(wrecked.has(String(a.r.player_id))) - Number(wrecked.has(String(b.r.player_id))) || a.d - b.d || a.i - b.i)
    .slice(0, RIVALS)
    .map((x) => x.r);
  if (picked.length >= RIVALS) return picked;
  const more = await rows(
    db.from(ESTATES).select(ESTATE_COLS).neq('player_id', me).neq('district', district).order('updated_at', { ascending: false }).limit(RIVALS * 4),
  );
  const seen = new Set(picked.map((r) => String(r.player_id)));
  for (const r of await shown(db, me, more, playerOf)) {
    if (picked.length >= RIVALS) break;
    const id = String(r.player_id);
    if (!seen.has(id)) picked.push(r);
  }
  return picked;
}

/**
 * `?daily=<lang>`: the daily results ask for people who climbed TODAY. Signed-in
 * daily players with an estate come first, closest to my own climb; the usual
 * nearest estates fill the rest. Returns player id -> today's metres.
 */
async function todaysRivals(db: Db, me: string, language: string): Promise<{ picked: Row[]; dailyM: Map<string, number> }> {
  const attempts = await shown(db, me, await rows(
    db.from('daily_word_tower_attempts')
      .select('player_id, best_height_m')
      .eq('puzzle_date', utcDateKey())
      .eq('language', language)
      .not('player_id', 'is', null)
      .order('best_height_m', { ascending: false })
      .limit(50),
  ), playerOf);
  const dailyM = new Map(attempts.map((a) => [String(a.player_id), Number(a.best_height_m) || 0]));
  const myM = dailyM.get(me) ?? 0;
  dailyM.delete(me);
  if (dailyM.size === 0) return { picked: [], dailyM };
  const estates = await rows(db.from(ESTATES).select(ESTATE_COLS).in('player_id', [...dailyM.keys()]));
  const picked = estates
    .map((r) => ({ r, d: Math.abs((dailyM.get(String(r.player_id)) ?? 0) - myM) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, RIVALS)
    .map((x) => x.r);
  return { picked, dailyM };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthedUser(request, { writes: true });
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const db = getSupabaseAdmin();
    if (!db) return NextResponse.json({ error: 'db unavailable' }, { status: 503 });

    const { estate: mine } = await loadOrCreateEstate(db, user.id);
    const wrecked = await wreckedToday(db, user.id);
    const dailyLang = new URL(request.url).searchParams.get('daily')?.slice(0, 8) || null;
    const today = dailyLang ? await todaysRivals(db, user.id, dailyLang) : { picked: [], dailyM: new Map<string, number>() };
    const [nearby, raids] = await Promise.all([
      nearest(db, user.id, mine.district, mine.bestM, wrecked),
      rows(
        db.from(RAIDS)
          .select('id, attacker_id, coins_stolen, blocked, plot, created_at')
          .eq('defender_id', user.id)
          .is('avenged_at', null)
          .order('created_at', { ascending: false })
          .limit(REVENGE * 2),
      ),
    ]);

    const near = [...today.picked];
    for (const r of nearby) {
      if (near.length >= RIVALS) break;
      if (!near.some((p) => String(p.player_id) === String(r.player_id))) near.push(r);
    }

    // Latest un-avenged raid per attacker.
    const revengeRaids: Row[] = [];
    const attackers = new Set<string>();
    for (const r of await shown(db, user.id, raids, attackerOf)) {
      const id = String(r.attacker_id);
      if (attackers.has(id) || revengeRaids.length >= REVENGE) continue;
      attackers.add(id);
      revengeRaids.push(r);
    }
    const nearIds = new Set(near.map((r) => String(r.player_id)));
    const missing = [...attackers].filter((id) => !nearIds.has(id));
    const extra = missing.length ? await rows(db.from(ESTATES).select(ESTATE_COLS).in('player_id', missing)) : [];
    const estates = new Map([...near, ...extra].map((r) => [String(r.player_id), r]));

    // Ruins: raids that actually damaged a rival's building lately. Fail-soft — the
    // board is still useful without them — but never silent (Class 4).
    let ruinRows: Row[] = [];
    if (nearIds.size) {
      try {
        ruinRows = await rows(
          db.from(RAIDS)
            .select('attacker_id, defender_id, created_at')
            .in('defender_id', [...nearIds])
            .eq('blocked', false)
            .gte('created_at', new Date(Date.now() - RUIN_WINDOW_MS).toISOString())
            .order('created_at', { ascending: false })
            .limit(60),
        );
        ruinRows = await shown(db, user.id, ruinRows, attackerOf);
      } catch (e) {
        captureApiError(e as Error, 'word-tower-estate-rivals-ruins');
      }
    }
    const ruinAttackers = new Set(ruinRows.map((r) => String(r.attacker_id)));
    const profiles = await profilesByIds(db, [...new Set([...nearIds, ...attackers, ...ruinAttackers])]);

    const ruinsOf = (id: string) => {
      const mine = ruinRows.filter((r) => String(r.defender_id) === id);
      const byNames: string[] = [];
      for (const r of mine) {
        const a = String(r.attacker_id);
        const name = a === user.id ? null : profiles.get(a)?.displayName;
        if (name && !byNames.includes(name) && byNames.length < RUIN_NAMES) byNames.push(name);
      }
      return { count: mine.length, by: byNames, byYou: mine.some((r) => String(r.attacker_id) === user.id) };
    };

    const view = (id: string) => {
      const r = estates.get(id);
      const e = r ? rowToEstate(r) : null;
      return {
        ...profiles.get(id)!,
        district: e?.district ?? 1,
        plots: e?.plots ?? [],
        shields: e?.shields ?? 0,
        bestM: e?.bestM ?? 0,
        lastTower: e?.lastTower ?? [],
        ruins: ruinsOf(id),
        wreckedToday: wrecked.has(id),
        dailyM: today.dailyM.get(id) ?? null,
      };
    };

    return NextResponse.json({
      rivals: near.map((r) => view(String(r.player_id))),
      revenge: revengeRaids.map((r) => ({
        raidId: String(r.id),
        coinsStolen: Number(r.coins_stolen) || 0,
        blocked: r.blocked === true,
        plot: (r.plot as string | null) ?? null,
        createdAt: String(r.created_at),
        rival: view(String(r.attacker_id)),
      })),
    });
  } catch (err) {
    captureApiError(err as Error, 'word-tower-estate-rivals');
    return NextResponse.json({ error: 'unexpected' }, { status: 500 });
  }
}
