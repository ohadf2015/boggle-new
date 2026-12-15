import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(
  fileURLToPath(new URL('../20261215170000_drop_avatar_emoji.sql', import.meta.url)),
  'utf8',
);

describe('drop avatar_emoji migration', () => {
  it('backs up every column before dropping it', () => {
    const drops = [...sql.matchAll(/ALTER TABLE public\.(\w+) DROP COLUMN (?:IF EXISTS )?(\w*avatar_emoji)/g)];
    expect(drops).toHaveLength(11);
    for (const drop of drops) {
      const backup = sql.indexOf(`FROM public.${drop[1]} `);
      expect(backup, drop[1]).toBeGreaterThan(-1);
      expect(backup, drop[1]).toBeLessThan(drop.index);
    }
  });

  it('keeps the backup private', () => {
    expect(sql).toMatch(/ALTER TABLE public\.avatar_emoji_backup_20261215 ENABLE ROW LEVEL SECURITY/);
    expect(sql).toMatch(/REVOKE ALL ON public\.avatar_emoji_backup_20261215 FROM PUBLIC, anon, authenticated/);
  });

  it('keeps the signed-out column grant on public_profiles and leaves out last_seen_at', () => {
    const grant = sql.match(/GRANT SELECT \(([^)]+)\) ON public\.public_profiles TO anon/);
    expect(grant?.[1]).toContain('avatar_config');
    expect(grant?.[1]).not.toContain('last_seen_at');
  });

  it('creates public_profiles before the functions and views that read it', () => {
    const created = sql.indexOf('VIEW public.public_profiles');
    expect(created).toBeGreaterThan(-1);
    expect(sql.indexOf('JOIN public.public_profiles')).toBeGreaterThan(created);
    expect(sql.indexOf('JOIN public_profiles')).toSatisfy((i) => i === -1 || i > created);
  });

  it('runs as one transaction', () => {
    expect(sql.trimStart().startsWith('BEGIN;')).toBe(true);
    expect(sql.trimEnd().endsWith('COMMIT;')).toBe(true);
  });
});
