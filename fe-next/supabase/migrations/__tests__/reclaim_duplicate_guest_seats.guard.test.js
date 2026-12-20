/**
 * 20261213190000_reclaim_duplicate_guest_seats replaces reclaim_classroom_seat so
 * duplicate same-name guest seats no longer block a reclaim (2026-12-07 audit:
 * one failed reclaim poisoned the name forever and classes grew by a row per
 * student per lesson). The safety rules must stay in the SQL: a seat moves only
 * when its own owner is demonstrably absent — never because a name is unique.
 */
const fs = require('fs');
const path = require('path');

const sql = fs.readFileSync(path.join(__dirname, '..', '20261213190000_reclaim_duplicate_guest_seats.sql'), 'utf8');
const body = sql.toLowerCase();

describe('reclaim_duplicate_guest_seats', () => {
  it('replaces reclaim_classroom_seat rather than inventing a second function', () => {
    expect(body).toMatch(/create or replace function public\.reclaim_classroom_seat\(/);
    expect(body).toMatch(/returns boolean/);
  });

  it('is server-only: revoked from browsers, granted to the service role', () => {
    expect(body).toMatch(/revoke all on function public\.reclaim_classroom_seat\(uuid, uuid, uuid\) from public, anon, authenticated;/);
    expect(body).toMatch(/grant execute on function public\.reclaim_classroom_seat\(uuid, uuid, uuid\) to service_role;/);
  });

  it('no longer refuses a reclaim just because the name is not unique', () => {
    expect(body).not.toMatch(/v_same_name/);
    expect(body).not.toMatch(/same_name\s*<>?\s*1/);
  });

  it('hands over only guest seats, only to a guest minted moments ago', () => {
    expect(body).toMatch(/coalesce\(v_from_anon, false\) = false or coalesce\(v_to_anon, false\) = false/);
    expect(body).toMatch(/v_to_created < now\(\) - interval '15 minutes'/);
  });

  it('never takes a seat that was active in the last 30 minutes (matches SEAT_IDLE_MINUTES)', () => {
    expect(body).toMatch(/greatest\(cm\.joined_at, p\.last_seen_at, p\.last_game_at\)/);
    expect(body).toMatch(/v_last_active > now\(\) - interval '30 minutes'/);
    const ts = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'lib', 'education', 'seatReclaim.ts'), 'utf8');
    expect(ts).toMatch(/SEAT_IDLE_MINUTES = 30;/);
  });

  it('never takes a rehearsal seat or a student already in the class', () => {
    expect(body).toMatch(/coalesce\(cm\.is_rehearsal, false\) = false/);
    expect(body).toMatch(/student_id = p_to_student/);
  });

  it('serialises reclaims per class so two devices cannot both win', () => {
    expect(body).toMatch(/pg_advisory_xact_lock\(hashtextextended\('seat_reclaim:'/);
  });
});
