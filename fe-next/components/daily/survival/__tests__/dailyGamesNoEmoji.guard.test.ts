import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..', '..', '..');
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : walk(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });

const FILES = [
  ...walk(join(ROOT, 'components/daily/survival')),
  ...walk(join(ROOT, 'components/wordTowerV2')),
  join(ROOT, 'components/daily/DailyWordHuntSurvival.tsx'),
  join(ROOT, 'utils/formatRewardMessage.ts'),
];

describe('Daily game UI (Word Hunt, Word Tower) draws icons, never emoji', () => {
  it.each(FILES.map((f) => relative(ROOT, f)))('%s has no emoji outside comments', (file) => {
    const code = readFileSync(join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code.match(/\p{Extended_Pictographic}/gu) ?? []).toEqual([]);
  });
});
