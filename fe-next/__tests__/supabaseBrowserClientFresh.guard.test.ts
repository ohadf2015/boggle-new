import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The first createBrowserClient call on a page sets the fetch every later caller gets
 * (see lib/__tests__/supabaseClientsFresh.test.ts), so each one has to pass freshFetch.
 */
const ROOT = path.resolve(__dirname, '..');

function callers(): string[] {
  const out = execFileSync('git', ['grep', '-l', 'createBrowserClient(', '--', '*.ts', '*.tsx'], { cwd: ROOT, encoding: 'utf8' });
  return out.split('\n').filter((f) => f && !/\.test\.tsx?$/.test(f));
}

describe('browser Supabase clients', () => {
  it('finds the client modules', () => {
    expect(callers()).toEqual(expect.arrayContaining(['lib/supabase.ts', 'utils/supabase/client.ts']));
  });

  it('every createBrowserClient call passes freshFetch', () => {
    const missing = callers().filter((file) => {
      const src = readFileSync(path.join(ROOT, file), 'utf8');
      const calls = src.split('createBrowserClient(').length - 1;
      const fresh = src.split('fetch: freshFetch()').length - 1;
      return fresh < calls;
    });
    expect(missing).toEqual([]);
  });
});
