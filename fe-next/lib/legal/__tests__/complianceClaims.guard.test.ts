import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

/** No certificate or audit backs these. /education/student-data says what is true instead. */
const CLAIM = 'COPPA|FERPA|SOC ?2|WCAG 2|(GDPR|CCPA).?(compliant|aware|requirements)|(by|per) (GDPR|CCPA)|требованиями GDPR|track children|without collecting|no student data to|[Nn]o personal (data|information) is|sin recoger datos personales|לאסוף מידע אישי|個人情報を集めず|personuppgifter samlas in';
const ALLOWED = [/^\s*(\/\/|\/?\*|\{\/\*)/, /\*\/\}$/, /keywords:/, /No outside certification|no privacy or security seal|אין לנו תו תקן/];

describe('public copy claims no compliance status', () => {
  it('has none in pages, translations or llms files', () => {
    const files = execFileSync('git', ['ls-files', 'app/[[]locale[]]', 'components', 'translations/*.js', 'public/*.txt'], { encoding: 'utf8', maxBuffer: 1 << 26 })
      .split('\n').filter((f) => /\.(ts|tsx|js|txt)$/.test(f) && !/__tests__|\.test\./.test(f));
    expect(files.length).toBeGreaterThan(1000);
    const out = (() => {
      try { return execFileSync('grep', ['-nHE', CLAIM, ...files], { encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) {
        if ((e as { status?: number }).status === 1) return '';
        throw e;
      }
    })();
    const hits = out.split('\n').filter(Boolean).filter((l) => !ALLOWED.some((ok) => ok.test(l.replace(/^[^:]+:\d+:/, ''))));
    expect(hits.map((h) => h.slice(0, 200))).toEqual([]);
  });
});
