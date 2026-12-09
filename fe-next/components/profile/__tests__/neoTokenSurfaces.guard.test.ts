import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';

const feRoot = join(__dirname, '..', '..', '..');
const SURFACES = [
  'components/profile/ReferralCard.tsx',
  'components/friends/FriendsList.tsx',
  'app/[locale]/settings/PageClient.tsx',
];
const RAW_PALETTE = /(?<![\w-])(?:[a-z]+:)*(?:bg|text|border|from|via|to|ring|divide)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b|(?<![\w-])(?:[a-z]+:)*(?:bg|text|border)-(?:white|black)(?![\w-])|bg-(?:linear|gradient)-|shadow-(?:xs|sm|md|lg|xl|2xl)\b/g;

describe('neo-token surfaces', () => {
  it.each(SURFACES)('%s uses no raw Tailwind palette, gradients or soft shadows', (file) => {
    const src = readFileSync(join(feRoot, file), 'utf8');
    expect(src.match(RAW_PALETTE) ?? []).toEqual([]);
  });
});
