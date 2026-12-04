import type { NextRequest } from 'next/server';
import { holidayRoute } from '@/lib/holidays/holidayRoute.server';
import { loadArcadeBoard } from '@/lib/holidays/arcade/board.server';

export async function GET(request: NextRequest) {
  const p = new URL(request.url).searchParams;
  return holidayRoute(request, { name: 'holiday-arcade-leaderboard', max: 60, guestOk: true }, ({ supabase, userId, input }) =>
    loadArcadeBoard(supabase, userId, input, p.get('game'), p.get('scope')),
  );
}
