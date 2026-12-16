/** A blocked player's browser must not write messages or challenges straight into the tables. */
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', '20261216190000_social_block_direct_inserts.sql');
const sql = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';

describe('social block covers direct inserts', () => {
  it.each([
    ['friend_messages', 'recipient_id'],
    ['friend_challenges', 'challenged_id'],
    ['async_board_challenges', 'challenged_id'],
  ])('%s has a restrictive insert policy on its target', (table, target) => {
    expect(sql).toMatch(
      new RegExp(`ON public\\.${table}\\s+AS RESTRICTIVE FOR INSERT TO authenticated\\s+WITH CHECK \\(public\\.social_send_allowed\\(${target}\\)\\)`)
    );
  });

  it('only answers for the caller and is closed to anon', () => {
    expect(sql).toMatch(/target_player_id = auth\.uid\(\)/);
    expect(sql).toMatch(/REVOKE ALL ON FUNCTION public\.social_send_allowed\(uuid\) FROM PUBLIC, anon/);
    expect(sql).toMatch(/SET search_path = ''/);
  });
});
