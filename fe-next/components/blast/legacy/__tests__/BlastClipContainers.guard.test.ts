import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// overflow-hidden makes a scroll container; in RTL its scroll origin moves when a flying piece
// overflows, and Chrome counts every inset-0 child as shifted (he CLS 0.3-0.5 per minute of play).
const read = (f: string) => readFileSync(join(__dirname, '..', f), 'utf8');

describe('Blast clip containers', () => {
  it.each([
    ['BlastStage.tsx', 'data-testid="blast-stage"'],
    ['BlastBoard.tsx', 'blast-board relative'],
  ])('%s clips with overflow:clip where supported', (file, marker) => {
    const line = read(file).split('\n').find((l) => l.includes(marker)) ?? '';
    expect(line).toContain('supports-[overflow:clip]:overflow-clip');
  });
});
