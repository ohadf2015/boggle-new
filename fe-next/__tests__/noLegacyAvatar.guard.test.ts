// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const SOURCE_DIRS = ['app', 'backend', 'components', 'contexts', 'hooks', 'host', 'lib', 'player', 'scripts', 'shared', 'types', 'utils'];
const SKIP_DIRS = new Set(['node_modules', '__tests__', '__mocks__', 'dist', '.next']);
const SOURCE_FILE = /\.(ts|tsx|js|mjs|cjs)$/;
const TEST_FILE = /\.(test|spec)\./;
const LEGACY = /avatar_?emoji|avatar_?image|profile_avatar_id|['"`/]avatars\/[\w${]/i;
const PRESET_LIST = /\bAVATARS\b/;
const isLegacy = (line: string) => LEGACY.test(line) || PRESET_LIST.test(line);

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* sourceFiles(join(dir, entry.name));
    } else if (SOURCE_FILE.test(entry.name) && !TEST_FILE.test(entry.name)) {
      yield join(dir, entry.name);
    }
  }
}

describe('retired avatar systems stay out of the app', () => {
  it('the matcher catches every retired spelling', () => {
    for (const line of ["select('avatar_emoji')", 'creatorAvatarEmoji', 'avatar_image', 'avatarImage={x}', 'AVATARS.map', '`/avatars/${id}.png`', 'AVATAR_EMOJIS']) {
      expect(isLegacy(line), line).toBe(true);
    }
    expect(isLegacy('avatar_config customAvatar seeded avatars')).toBe(false);
  });

  it('no source file uses emoji or preset-picture avatars', () => {
    let scanned = 0;
    const hits: string[] = [];
    for (const dir of SOURCE_DIRS) {
      for (const file of sourceFiles(join(ROOT, dir))) {
        scanned++;
        readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
          if (isLegacy(line)) hits.push(`${relative(ROOT, file)}:${i + 1} ${line.trim().slice(0, 100)}`);
        });
      }
    }
    expect(scanned).toBeGreaterThan(1000);
    expect(hits).toEqual([]);
  });

  it('the preset pictures are gone', () => {
    expect(existsSync(join(ROOT, 'public/avatars'))).toBe(false);
  });
});
