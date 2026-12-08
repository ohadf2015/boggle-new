/**
 * Guard: the removed class-analytics page must stay removed from every
 * teacher-facing link. `/teacher/classroom/[id]/analytics` now exists only as
 * a server redirect into the canonical reports hub (`teacherResultsHref`);
 * no button, link or router call in teacher/education source may hand a
 * teacher that URL (education-audit-2026-11-08 P0-3: three reports entry
 * points, consolidated into `/teacher/reports`). The API route
 * `/api/education/classroom/[id]/analytics` is a data endpoint, not a page,
 * and is deliberately out of scope here.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../../..');

const SCAN_DIRS = [
  'app/[locale]/teacher',
  'components/teacher',
  'components/education',
  'lib/education',
  'lib/navigation',
];

/** A href/router target for the old page: /teacher/classroom/<seg>/analytics, where <seg> is a uuid-ish id, a var, or [id]. */
const OLD_PAGE_HREF = /teacher\/classroom\/(\$\{[^}]*\}|\[[^\]]+\]|[A-Za-z0-9_-]+)\/analytics(?!Api)/;

function filesUnder(dir: string): string[] {
  const abs = resolve(ROOT, dir);
  const out: string[] = [];
  for (const name of readdirSync(abs)) {
    const path = join(abs, name);
    if (statSync(path).isDirectory()) out.push(...filesUnder(join(dir, name)));
    else if (/\.(tsx|ts|jsx|js)$/.test(name) && !/\.test\.|\.spec\.|__tests__/.test(path)) out.push(join(dir, name));
  }
  return out;
}

describe('class analytics page stays consolidated into /teacher/reports', () => {
  it('no teacher or education source hands out the old /teacher/classroom/*/analytics page URL', () => {
    const leaks = SCAN_DIRS.flatMap(filesUnder).filter((file) =>
      OLD_PAGE_HREF.test(readFileSync(resolve(ROOT, file), 'utf8')),
    );
    expect(leaks).toEqual([]);
  });
});
