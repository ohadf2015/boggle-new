const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..');
const file = fs.readdirSync(dir).find((f) => f.endsWith('_daily_blast_attempts.sql'));
const sql = file ? fs.readFileSync(path.join(dir, file), 'utf8') : '';

describe('daily Blast 3D migration', () => {
  it('Given one try a day, then an account or a guest has one row per day, and never both owners', () => {
    expect(sql).toMatch(/UNIQUE \(player_id, puzzle_date\)/);
    expect(sql).toMatch(/UNIQUE \(guest_fingerprint, puzzle_date\)/);
    expect(sql).toMatch(/num_nonnulls\(player_id, guest_fingerprint\) = 1/);
  });

  it('Given scores are written by the game server, then players only read their own row', () => {
    expect(sql).toMatch(/ALTER TABLE public\.daily_blast_attempts ENABLE ROW LEVEL SECURITY/);
    expect(sql).toMatch(/REVOKE ALL ON public\.daily_blast_attempts FROM PUBLIC, anon, authenticated/);
    expect(sql).toMatch(/FOR SELECT TO authenticated USING \(\(select auth\.uid\(\)\) = player_id\)/);
    expect(sql).not.toMatch(/FOR (INSERT|UPDATE|DELETE|ALL)/i);
    expect(sql).not.toMatch(/ADD TABLE/i);
  });

  it('Given both games fill the same place in the day, then one view holds both and season points read it', () => {
    const view = sql.slice(sql.indexOf('VIEW public.daily_main_plays'), sql.indexOf('VIEW public.daily_blast_leaderboard'));
    expect(view).toContain('public.daily_word_hunt_attempts');
    expect(view).toContain('public.daily_blast_attempts');
    expect(view).toMatch(/security_invoker = on/);
    const season = sql.slice(sql.indexOf('FUNCTION public.recompute_current_season_leaderboard'));
    expect(season).toMatch(/FROM daily_main_plays WHERE player_id = p_player_id\s+ORDER BY puzzle_date, language, solved DESC, completed_at ASC/);
    expect(season).toMatch(/SECURITY DEFINER\s+SET search_path TO 'public'/);
  });
});
