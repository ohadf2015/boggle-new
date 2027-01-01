import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(__dirname, '../../..');
const migrations = readdirSync(join(__dirname, '..'))
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(join(__dirname, '..', f), 'utf8').replace(/--.*/g, ''));

const guard = migrations.filter((sql) => /CREATE OR REPLACE FUNCTION public\.guard_profiles_privileged_columns/i.test(sql)).at(-1);
const quoted = (text) => [...text.matchAll(/'(\w+)'/g)].map((m) => m[1]);
const locked = new Set([
  ...quoted(guard.match(/v_locked constant text\[\] := ARRAY\[([\s\S]*?)\]/)[1]),
  ...[...guard.matchAll(/NEW\.(\w+)\s+IS DISTINCT FROM OLD\./g)].map((m) => m[1]),
]);

// A player may change these on their own row.
const EDITABLE = `
  username display_name avatar_emoji avatar_color avatar_config avatar_customized has_customized_profile
  country_code language holiday_key chosen_title player_style player_style_modal_shown_at share_achievements
  achievement_counts purchased_cosmetics equipped_cosmetics
  mp_win_streak_classic mp_best_streak_classic mp_win_streak_wordhunt mp_best_streak_wordhunt
  utm_source utm_medium utm_campaign referrer landing_path signup_surface last_seen_at gift_modal_dismissed_at
  teacher_activation_invite_copied_at teacher_activation_live_started_at teacher_activation_checklist_dismissed_at
  teacher_activation_room_opened_at teacher_trial_checklist_dismissed_at teacher_trial_checklist_completed_at
  daily_email_subscribed avatar_image timezone
`.trim().split(/\s+/);
// Saved by the account and stats routes.
const ACCOUNT_AND_STATS = `
  birth_year age_verified_at safety_ack_at social_features_override
  total_time_played casual_games unique_days_played last_game_at prestige_unlocks player_title
  total_games total_score total_words longest_word longest_word_length
`.trim().split(/\s+/);
const ROW_BOOKKEEPING = ['id', 'created_at', 'updated_at'];

// On the database, but added outside the migrations.
const NOT_IN_MIGRATIONS = [
  'total_coins', 'lifetime_coins_earned', 'has_customized_profile', 'avatar_image',
  'daily_email_subscribed', 'email_unsubscribe_token', 'timezone', 'last_daily_email_sent_at',
];

function profileColumns() {
  const columns = new Set(NOT_IN_MIGRATIONS);
  for (const sql of migrations) {
    const table = sql.match(/create table (?:if not exists )?(?:public\.)?profiles\s*\(([\s\S]*?)\n\);/i);
    for (const line of table?.[1].split('\n') ?? []) {
      const name = line.trim().split(/\s+/)[0];
      if (/^[a-z_]+$/.test(name)) columns.add(name);
    }
    for (const [, body] of sql.matchAll(/alter table (?:only )?(?:if exists )?(?:public\.)?profiles\b([^;]*);/gi)) {
      for (const [, c] of body.matchAll(/add column (?:if not exists )?"?(\w+)/gi)) columns.add(c);
      for (const [, c] of body.matchAll(/drop column (?:if exists )?"?(\w+)/gi)) columns.delete(c);
    }
  }
  return [...columns];
}

// The client arrives as a parameter; every caller passes the server client.
const SERVER_CLIENT_PARAM = [
  'app/api/blast/result/processCompletion.ts', 'backend/handlers/bumpTeacherLastSeen.ts',
  'backend/routes/dailyChallenge/profileStats.ts', 'lib/admin/reportActions.ts', 'lib/adventure/play/ecosystem.ts',
  'lib/avatar/grantChestPart.server.ts', 'lib/campaignRecipients.ts', 'lib/education/proGrantServer.ts',
  'lib/email/lifecycleUnsubscribe.ts', 'lib/engagement/claimCalendarReward.server.ts',
  'lib/reengagementEmail.ts', 'lib/welcomeEmail.ts',
];
const SERVER_CLIENT = /createAdminClient|getSupabaseAdmin|getSupabase\(\)|=\s*admin\(\)|createServiceClient/;

function balanced(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if ('({['.includes(text[i])) depth++;
    if (')}]'.includes(text[i]) && --depth === 0) return text.slice(open + 1, i);
  }
  return text.slice(open + 1);
}

/** Column names a payload can carry, following one variable back to where it is built. */
function keysOf(payload, text) {
  const keys = [...payload.matchAll(/(?:^|[{,\s])(\w+)\s*(?::|,|\}|$)/g)].map((m) => m[1]);
  for (const name of payload.match(/^\s*(\w+)\s*$|\.\.\.(\w+)/)?.slice(1).filter(Boolean) ?? []) {
    for (const [, c] of text.matchAll(new RegExp(`\\b${name}\\.(\\w+)\\s*=[^=]`, 'g'))) keys.push(c);
    for (const m of text.matchAll(new RegExp(`\\b${name}\\b[^=\\n;]*=\\s*\\{`, 'g'))) {
      keys.push(...[...balanced(text, m.index + m[0].length - 1).matchAll(/(\w+)\s*:/g)].map((k) => k[1]));
    }
  }
  return keys;
}

function sourceFiles(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => {
    if (e.name === 'node_modules' || e.name === '__tests__') return [];
    if (e.isDirectory()) return sourceFiles(join(dir, e.name));
    return /\.(ts|tsx|js)$/.test(e.name) && !/\.test\./.test(e.name) ? [join(dir, e.name)] : [];
  });
}

/** Writes to profiles made with the player's own session: [file, column]. */
function playerSessionWrites() {
  const writes = [];
  for (const file of ['app', 'lib', 'hooks', 'components', 'contexts', 'utils', 'backend'].flatMap(sourceFiles)) {
    const text = readFileSync(join(root, file), 'utf8');
    if (!/updateProfile\(|['"]profiles['"]/.test(text)) continue;
    const add = (open) => keysOf(balanced(text, open), text).forEach((c) => writes.push([relative('.', file), c]));
    for (const m of text.matchAll(/\bupdateProfile\(/g)) add(m.index + m[0].length - 1);
    for (const m of text.matchAll(/(\w+)[\w.()!?]*\s*\.from\(\s*['"]profiles['"][^)]*\)\s*\.(update|upsert)\(/g)) {
      const made = [...text.slice(0, m.index).matchAll(new RegExp(`\\b${m[1]}\\b[^=\\n;(]*(=[^;]*)`, 'g'))].at(-1)?.[1] ?? '';
      if (SERVER_CLIENT.test(made) || SERVER_CLIENT_PARAM.includes(file)) continue;
      add(m.index + m[0].length - 1);
    }
  }
  return writes;
}

describe('profiles guard trigger', () => {
  it('has every column on the editable list or under the guard', () => {
    const known = new Set([...EDITABLE, ...ACCOUNT_AND_STATS, ...ROW_BOOKKEEPING, ...locked]);
    expect(profileColumns().filter((c) => !known.has(c))).toEqual([]);
  });

  it('leaves the editable columns open', () => {
    expect(EDITABLE.filter((c) => locked.has(c))).toEqual([]);
  });

  it('meets no write made with the player session to a guarded column', () => {
    const writes = playerSessionWrites();
    expect(writes).toContainEqual(['hooks/useMpWinStreak.ts', 'mp_win_streak_classic']);
    expect(writes).toContainEqual(['app/api/player/gifts/dismiss-modal/route.ts', 'gift_modal_dismissed_at']);
    expect(writes.filter(([, c]) => locked.has(c))).toEqual([]);
  });
});
