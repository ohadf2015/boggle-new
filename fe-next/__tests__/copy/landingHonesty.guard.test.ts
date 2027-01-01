import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOTAL_LEVELS } from '@/lib/adventure/constants';
import { DRILL_ORDER } from '@/lib/drills/nextDrill';
import { MAX_BOTS_PER_ROOM } from '@/shared/constants/gameConstants';

const FALSE_CLAIMS: Record<string, RegExp> = {
  'rooms do get bots, labelled as bots':
    /every opponent is (?:a )?(?:real|human)|(?:\bno|\bzero|\bwithout|\bsin|\binga|\butan) bot(?:s|tar)?\b|(?:actual|only real|real) humans?\b|(?:בלי|ללא|אין) בוטים|ボット(?:なし|は?いません)|без ботов|никаких ботов/iu,
  'the adventure has 70 levels':
    /\b[1-9]\d{2,}\+? (?:adventure |aventyrs)?(?:levels|niveles|nivåer|banor|уровн)|[1-9]\d{2,}\+? שלבים|[1-9]\d{2,}\+?\s?(?:以上の)?(?:レベル|ステージ)/iu,
  'there are not 30 game modes':
    /\b[3-9]\d\+? (?:game |fun )?(?:modes|modos|spellägen|режим)|[3-9]\d\+? מצבי|[3-9]\d\+?\s?(?:以上の)?(?:ゲーム)?モード/iu,
  'the game is in six languages':
    /\b5 \((?:EN|ES|HE|SV|JA)\b|(?:\b5|\bfive) languages \(|עברית \+ 4 שפות/iu,
  'pattern-switcher is retired, so four drills are live':
    /\b(?:5|five|cinco|fem) (?:[\p{L}-]+ ){0,2}(?:drills?|drill (?:modes|types)|ejercicios|övningar|ordövningar)\b|(?:\b5|חמישה|חמש[הת]?) (?:תרגיל|תרגול|אימונ)|(?<!\p{L})(?:5|пять) (?:\p{L}+ ){0,2}упражнени|(?:ドリル|トレーニング)\s?(?:5|５)\s?(?:種|つ|個)|(?<!\d)(?:5|５)(?:つ|種類?)の(?:\p{L}{0,6})?ドリル/iu,
  'the game shows ads':
    /optional rewarded only|ads? \(optional|ad-supported \(optional|sin anuncios molestos|never any ads/iu,
  'rival attacks without support':
    /bot opponents disguised|ads? (?:constantly|every 30 seconds)|way too many ads/iu,
};

/** Rival facts from its own store page, lobby labels ("No bots yet") and quests about beating a person. */
const TRUE_LINE = /wordscapes|languages: '5 \(EN · ES · DE · FR · PT\)'|"noBots"|"beat_human"|You beat a real human/i;

const SKIP = /__tests__|\.test\.|\/(?:admin|dev|blog|teacher|student|profile|settings|legal)\//;
const files = execFileSync('git', ['ls-files', 'app', 'lib/comparison', 'translations'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => /^(app\/\[locale\]|lib|translations)\/.*\.(tsx?|js)$/.test(f) && f !== 'translations/loadTranslation.ts' && !SKIP.test(f));

describe('landing copy says only what the game does', () => {
  it('reads the landing pages', () => {
    expect(files.length).toBeGreaterThan(150);
    expect(files).toContain('app/[locale]/lexiclash-vs-scrabble/page.tsx');
  });

  it('checks claims that are still false in the code', () => {
    expect(TOTAL_LEVELS).toBe(70);
    expect(DRILL_ORDER).toHaveLength(4);
    expect(MAX_BOTS_PER_ROOM).toBeGreaterThan(0);
  });

  it.each(Object.entries(FALSE_CLAIMS))('%s', (_reason, claim) => {
    const hits = files.flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .flatMap((line, i) => (claim.test(line) && !TRUE_LINE.test(line) ? [`${file}:${i + 1} ${line.match(claim)?.[0]}`] : [])),
    );
    expect(hits).toEqual([]);
  });

  it('catches the sentences that used to be on these pages', () => {
    const old = ['No pay-to-win, no bots, real players', 'adventure mode with 100+ levels', '30+ game modes', 'five brain-training drills', '5 quick cognitive drills', '5 ejercicios cognitivos rápidos', '5 snabba kognitiva övningar', '5 תרגולים קוגניטיביים קצרים', '短時間の認知ドリル5種', '5 быстрых когнитивных упражнений', '5 (EN, HE, SV, JA, ES)', 'Ad-supported (optional)', 'hit you with full-screen ads constantly'];
    for (const line of old) expect(Object.values(FALSE_CLAIMS).some((c) => c.test(line)), line).toBe(true);
    expect(Object.values(FALSE_CLAIMS).some((c) => c.test('bots can fill in, and they carry a bot label'))).toBe(false);
  });
});
