/**
 * reclaim_classroom_seat moves a roster seat from one account to another. Its safety
 * rules live in the SQL so no caller can widen them; these pins keep them there.
 */
const fs = require('fs');
const path = require('path');

const sql = fs.readFileSync(path.join(__dirname, '..', '20261204090000_reclaim_classroom_seat.sql'), 'utf8');
const body = sql.toLowerCase();

describe('reclaim_classroom_seat', () => {
  it('is server-only: revoked from browsers, granted to the service role', () => {
    expect(body).toMatch(/revoke all on function public\.reclaim_classroom_seat\(uuid, uuid, uuid\) from public, anon, authenticated;/);
    expect(body).toMatch(/grant execute on function public\.reclaim_classroom_seat\(uuid, uuid, uuid\) to service_role;/);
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

  it('refuses when the name is not unique in the class, or the seat is a rehearsal', () => {
    expect(body).toMatch(/if v_same_name <> 1 then/);
    expect(body).toMatch(/coalesce\(cm\.is_rehearsal, false\) = false/);
  });

  it('serialises reclaims per class so two devices cannot both win', () => {
    expect(body).toMatch(/pg_advisory_xact_lock\(hashtextextended\('seat_reclaim:'/);
  });
});
