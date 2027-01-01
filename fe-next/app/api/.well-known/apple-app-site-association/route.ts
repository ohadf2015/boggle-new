/**
 * Apple App Site Association (AASA)
 * Serves the AASA file for iOS Universal Links verification
 * Must be at /.well-known/apple-app-site-association with Content-Type: application/json
 */

import { NextResponse } from 'next/server';

const APP_BUNDLE_ID = 'live.lexiclash.app';

export async function GET() {
  const teamId = process.env.APPLE_TEAM_ID || '';

  // There is no iOS app until a team ID is set. iOS caches whatever it gets, so never serve an appID without one.
  if (!teamId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  const appId = `${teamId}.${APP_BUNDLE_ID}`;

  const aasa = {
    applinks: {
      apps: [],
      details: [
        {
          appID: appId,
          paths: [
            '/auth/callback*',
            '/*/auth/callback*',
            '/join/*',
            '/*/join/*',
            '/*/adventure*',
            '/*/multiplayer*',
            '/*/leaderboard*',
            ...['daily', 'quests', 'quick-play', 'singleplayer', 'player', 'friend-challenge', 'challenge', 'connections', 'room'].flatMap((p) => [`/${p}*`, `/*/${p}*`]),
          ],
        },
      ],
    },
    webcredentials: {
      apps: [appId],
    },
  };

  return NextResponse.json(aasa, {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
