import fs from 'fs';
import path from 'path';

// Scores read with the visitor's session can differ per visitor, so a shared cache must not keep them.
const SCORE_SOURCE = /from\(\s*['"][a-z_]*(leaderboards?|attempts|_scores|_stats|_results|ratings|matches)['"]/;
const SHARED_CACHE = /s-maxage|['"`]public,/;
const SESSION_CLIENT = /@\/utils\/supabase\/server/;

function routes(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : routes(full);
    return entry.name === 'route.ts' ? [full] : [];
  });
}

describe('score routes that read with the visitor session', () => {
  const api = path.join(__dirname, '../..');
  const all = routes(api).map((file) => ({ file: path.relative(api, file), code: fs.readFileSync(file, 'utf8') }));
  const perVisitor = all.filter(({ code }) => SESSION_CLIENT.test(code) && SCORE_SOURCE.test(code));

  it('finds the custom puzzle routes', () => {
    expect(perVisitor.map((r) => r.file)).toEqual(expect.arrayContaining([
      'custom-puzzle/[puzzleCode]/leaderboard/route.ts',
      'custom-puzzle/[puzzleCode]/stats/route.ts',
    ]));
  });

  it('never sends them to a shared cache', () => {
    expect(perVisitor.filter((r) => SHARED_CACHE.test(r.code)).map((r) => r.file)).toEqual([]);
  });
});
