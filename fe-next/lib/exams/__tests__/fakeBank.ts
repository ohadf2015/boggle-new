/** Made-up questions with the shape of the real bank. Invented data: it finds bugs, it is not a score. */
import { SKILLS, type Level, type Pool, type RawEntry, type RawQuestion } from '../types';

const LEVELS: Level[] = [1, 2, 3, 4, 5];
const question = (id: string, sk: string): RawQuestion => ({ id, sk, q: `${id} ____`, o: [`${id} right`, `${id} x`, `${id} y`, `${id} z`], he: 'הסבר קצר' });

export function fakeEntries(perSkillLevel = 3, passagesPerLevel = 3): RawEntry[] {
  const out: RawEntry[] = [];
  const pools: Pool[] = ['exam', 'practice'];
  for (const pool of pools) for (const lv of LEVELS) {
    for (const t of ['sc', 'rs'] as const) for (const sk of SKILLS[t]) for (let n = 0; n < perSkillLevel; n++) {
      const id = `${t}-${pool}-${lv}-${sk}-${n}`;
      out.push({ ...question(id, sk), t, pool, lv, ...(sk === 'vocab' ? { w: `word${lv}${n % 2}` } : {}) });
    }
    for (let n = 0; n < passagesPerLevel; n++) {
      const id = `rc-${pool}-${lv}-${n}`;
      out.push({ id, t: 'rc', pool, lv, title: id, text: 'text', qs: SKILLS.rc.slice(0, 5).map((sk, i) => question(`${id}-${i}`, sk)) });
    }
  }
  for (const [i, lv] of ([1, 2, 3, 4, 5, 1, 2, 3, 4, 5, 2, 4] as Level[]).entries()) out.push({ ...question(`sc-fixed-${i}`, 'vocab'), t: 'sc', pool: 'fixed', lv });
  for (const [i, lv] of ([1, 2, 3, 4, 5, 3] as Level[]).entries()) out.push({ ...question(`rs-fixed-${i}`, 'cause'), t: 'rs', pool: 'fixed', lv });
  out.push({ id: 'rc-fixed', t: 'rc', pool: 'fixed', lv: 3, title: 'f', text: 'text', qs: SKILLS.rc.slice(0, 5).map((sk, i) => question(`rc-fixed-${i}`, sk)) });
  return out;
}
