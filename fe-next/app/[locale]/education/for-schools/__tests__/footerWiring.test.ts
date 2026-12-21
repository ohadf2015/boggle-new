import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const read = (rel: string) => readFileSync(join(__dirname, rel), 'utf8');

describe('shared education footer wiring', () => {
  it('for-schools renders the education footer', () => {
    expect(read('../page.tsx')).toContain('<EducationFooter />');
  });
  it('the upgrade page shows it to signed-out visitors only', () => {
    expect(read('../../../teacher/upgrade/PageClient.tsx')).toContain('{publicVisitor && <EducationFooter />}');
  });
});
