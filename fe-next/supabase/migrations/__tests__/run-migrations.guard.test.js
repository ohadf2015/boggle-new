const { spawnSync } = require('child_process');
const path = require('path');

const SCRIPT = path.join(__dirname, '../run-migrations.js');

describe('Migration runner without Supabase credentials', () => {
  it('Given no URL or service key, When it runs, Then it stops with exit code 1 and names the problem', () => {
    const env = { ...process.env };
    delete env.SUPABASE_URL;
    delete env.NEXT_PUBLIC_SUPABASE_URL;
    delete env.SUPABASE_SERVICE_ROLE_KEY;

    const run = spawnSync('node', [SCRIPT], { env, encoding: 'utf8', timeout: 10_000 });

    expect(run.status).toBe(1);
    expect(run.stderr).toContain('Missing required environment variables');
  }, 15_000);
});
