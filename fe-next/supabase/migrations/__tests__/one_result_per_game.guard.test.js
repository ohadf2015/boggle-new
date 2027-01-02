const fs = require('fs');
const path = require('path');

const sql = fs.readFileSync(path.join(__dirname, '..', '20270102100100_one_result_per_game.sql'), 'utf8').replace(/--.*$/gm, '');

describe('one game is stored once', () => {
  it('Quick Play: one result per player, mode and board, from a fixed day on', () => {
    expect(sql).toMatch(/UNIQUE INDEX[^;]*quick_play_results \(user_id, mode, seed\)\s+WHERE created_at >= '2027-01-03 00:00:00\+00';/);
  });

  it('drills: one result per player, drill and submission, only where the page sent one', () => {
    expect(sql).toMatch(/UNIQUE INDEX[^;]*drill_sessions \(user_id, drill_type, \(extra_data->>'submissionId'\)\)\s+WHERE extra_data->>'submissionId' <> '';/);
  });

  it('changes no stored rows', () => {
    expect(sql).not.toMatch(/\b(delete|update|truncate|insert)\b/i);
  });
});
