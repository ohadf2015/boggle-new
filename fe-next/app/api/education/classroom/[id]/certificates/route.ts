import { NextResponse } from 'next/server';
import { requireTeacherPro } from '@/lib/education/pro/requireTeacherPro';
import { authorizeClassroomOwner } from '@/lib/education/ownedClassroomRoute';
import { getRecentClassroomGames } from '@/lib/supabase/analyticsLastGame';
import { buildCertificates } from '@/lib/education/certificates/classCertificates';
import logger from '@/utils/logger';

const GAME_CODE_RE = /^[A-Za-z0-9_-]{1,32}$/;
const GAMES_SCANNED = 12;
const NAME_MAX = 40;

/**
 * GET /api/education/classroom/[id]/certificates?game=CODE&fallback=Student — Teacher Pro.
 * A certificate for every student of one class game. 401/400/403 ownership, 402 not Pro,
 * 503 entitlement unreadable, 404 game not among the recent ones.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const auth = await authorizeClassroomOwner(req, id);
  if (!auth.ok) return auth.response;

  const notPro = await requireTeacherPro(auth.userId);
  if (notPro) return notPro;

  const url = new URL(req.url);
  const game = url.searchParams.get('game') ?? '';
  if (!GAME_CODE_RE.test(game)) return NextResponse.json({ ok: false, error: 'Invalid game' }, { status: 400 });
  const fallbackName = (url.searchParams.get('fallback') ?? '').trim().slice(0, NAME_MAX) || 'Student';

  const { data, error } = await getRecentClassroomGames(auth.classroom.id, GAMES_SCANNED, { fallbackName }, auth.sb as never);
  if (error) {
    logger.error('[certificates] game read failed', error);
    return NextResponse.json({ ok: false, error: 'Could not read the game' }, { status: 500 });
  }
  const index = data.findIndex((g) => g.gameCode === game);
  if (index < 0) return NextResponse.json({ ok: false, error: 'Game not found' }, { status: 404 });

  const current = data[index];
  const previous = data[index + 1];
  const sameLessons = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
  const comparable = !!previous && previous.gameMode === current.gameMode && sameLessons(previous.lessonIds, current.lessonIds);

  const certificates = buildCertificates({
    players: current.players,
    previousPlayers: comparable ? previous.players : undefined,
    set: 'class',
    fallbackName,
  });
  return NextResponse.json({ ok: true, certificates }, { headers: { 'Cache-Control': 'no-store' } });
}
