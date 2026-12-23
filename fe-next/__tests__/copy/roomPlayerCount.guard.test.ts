import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

const PEOPLE = '(?:players?|friends|people|jugadores|amigos|personas|spelare|vänner|שחקנים|חברים|игрок|друз|человек)';
const OLD_COUNT = new RegExp(
  [
    `(?<![\\d.,])2\\s?(?:[-–—〜～]|to|till|a|до|עד|から|人から)\\s?20(?:\\+|(?=\\s?(?:人|プレイヤー))|(?=\\s?${PEOPLE})|(?=\\s(?:и больше|real-time)))`,
    `(?:up to|hasta|upp till|до|עד) 20\\+? ${PEOPLE}`,
    `(?<![\\d.,])20\\+ ?(?:人|${PEOPLE})`,
    '最大20人',
  ].join('|'),
  'iu',
);

/** Meta descriptions whose 28-day measuring window ends on 2027-01-01. Remove each entry with its fix. */
const FROZEN: Record<string, number> = {
  'app/[locale]/lexiclash-vs-apalabrados/page.tsx': 3,
  'app/[locale]/lexiclash-vs-wordfeud/page.tsx': 3,
};

const files = execFileSync('git', ['ls-files', 'app', 'components', 'lib', 'translations', 'public/*.txt'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => /\.(tsx?|js|txt)$/.test(f) && !/__tests__|\.test\./.test(f));

describe('room player count in copy', () => {
  it('never states the old 20 player limit', () => {
    const found: Record<string, number> = {};
    for (const file of files) {
      const hits = readFileSync(file, 'utf8').split('\n').filter((line) => OLD_COUNT.test(line)).length;
      if (hits) found[file] = hits;
    }
    expect(files.length).toBeGreaterThan(1000);
    expect(found).toEqual(FROZEN);
  });

  it.each(['en', 'he', 'sv', 'ja', 'es', 'ru'])('%s translations name the limit the server enforces', (locale) => {
    const tag = readFileSync(`translations/${locale}.js`, 'utf8').match(/"modeTagMultiplayer": "([^"]+)"/)?.[1];
    expect(tag).toMatch(new RegExp(`2[-–〜]${MAX_PLAYERS_PER_ROOM}(?!\\d)`));
  });
});
