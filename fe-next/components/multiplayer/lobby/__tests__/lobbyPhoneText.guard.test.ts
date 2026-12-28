import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../../..');
const LOBBY = 'components/multiplayer/lobby';
const FILES = [
  ...readdirSync(join(ROOT, LOBBY)).filter((f) => f.endsWith('.tsx')).map((f) => `${LOBBY}/${f}`),
  'components/multiplayer/shell/MpPrimaryCta.tsx',
  'host/components/pre-game/PlayerRoster.tsx',
  'host/components/pre-game/SoloPlayPrompt.tsx',
  'player/components/PlayerWaitingView.tsx',
];
const SMALL = /(?<![\w:-])text-(?:xs\b|\[(?:length:calc\()?1[0-3]px)/;
const PHONE_SIZE = /max-\[719px\]:text-(?:sm|base)\b/;
/** Number badges in a 20px circle, the "new" corner tag, a label hidden on phones, and a desktop-only cue. */
const EXEMPT = /min-w-5 h-5|absolute -top-2 end-2|inline-flex shrink-0 items-center gap-1 h-7 px-1\.5|max-\[719px\]:hidden/;

describe('lobby text on phones', () => {
  it.each(FILES)('%s keeps every line of text at 14px or more below 720px', (file) => {
    const small = readFileSync(join(ROOT, file), 'utf8')
      .split('\n')
      .filter((line) => SMALL.test(line) && !PHONE_SIZE.test(line) && !EXEMPT.test(line));
    expect(small).toEqual([]);
  });
});
