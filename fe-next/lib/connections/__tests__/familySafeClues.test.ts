import { describe, expect, it } from 'vitest';
import { EN_PUZZLES } from '../puzzles/generated/en.generated';
import { ES_PUZZLES } from '../puzzles/generated/es.generated';
import { HE_PUZZLES } from '../puzzles/generated/he.generated';
import { JA_PUZZLES } from '../puzzles/generated/ja.generated';
import { RU_PUZZLES } from '../puzzles/generated/ru.generated';
import { SV_PUZZLES } from '../puzzles/generated/sv.generated';

/**
 * Children play Word Bridge at home and in class, so a clue never leans on
 * killing, terror, mass violence, weapons, sex or slurs. Everyday idioms
 * ("deadline") stay.
 */
const UNFIT = [
  /\b(murder|violent death|genocide|massacre|terroris|suicide|nazi|hiroshima)/i,
  /(atentado|ejecuci[oó]n|asesin|masacre|suicid|misil|bomba at[oó]mica|cámara de gas|coche bomba)/i,
  /(פיגוע|רצח|נאצי|התאבד)/,
  /(テロ|殺人|虐殺|原爆|自殺)/,
  /(убийств|террор|ядерн|массового поражения|нацист|самоубий)/i,
  /(\bgun\b|gunfire|gunpowder|shotgun|\bfirearms?\b)/i,
  /(tiroteo|fuego cruzado|tiro de gracia|cargas de profundidad|bombas antisubmarinas|antipersona|bala perdida)/i,
  /(כלי נשק|נשק גרעיני|רובה|אקדח)/,
  /(мина замедленного|рванёт)/i,
  /(agent orange|fire arm|mine field)/i,
  /(francotirador|munición|arma blanca|mal trato|mar adentro|naranja mecánica)/i,
  /(חיסול ממוקד|מטען חבלה|שדה מוקשים|רימון יד|קרב יריות|שוק עבדים|איבר מין)/,
  /(ライフル|肌の色)/,
  /(молотова|пояс верности|эдипов|татарин)/i,
  /(\bkrut|explosiv)/i,
  /(självmord|\bmord|massaker|nazis|terror)/i,
];

describe('Word Bridge clues are fit for children', () => {
  it.each([
    ['en', EN_PUZZLES],
    ['es', ES_PUZZLES],
    ['he', HE_PUZZLES],
    ['ja', JA_PUZZLES],
    ['ru', RU_PUZZLES],
    ['sv', SV_PUZZLES],
  ])('%s', (_locale, puzzles) => {
    const bad = puzzles
      .map((p) => `${p.id}: ${p.word1} ${p.bridge} ${p.word2} | ${p.hint ?? ''}`)
      .filter((text) => UNFIT.some((rule) => rule.test(text)));
    expect(bad).toEqual([]);
  });
});
