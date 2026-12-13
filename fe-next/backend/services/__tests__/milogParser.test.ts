/**
 * Milog page parser — real page shapes (Dec 2026).
 * The part of speech sits inside the link text, and a search page lists
 * similar words for ANY input, so only entries for the queried word count.
 */
import { parseVerificationResult } from '../milogParser';

describe('parseVerificationResult (real Milog page shapes)', () => {
  it('reads the word type when the link text has inner tags, entities and a trailing path', () => {
    const html = `
      <div class="sr_e"><a class='sr_e_txt' title="x" href='/שלום/e_2839/'>
        <span class="nikud">שָׁלוֹם</span> - שם עצם, זכר, שורש: של&quot;מ
      </a><img src="/speaker.png"> 1. מילת ברכה</div>
    `;

    const result = parseVerificationResult(html, 'שלום');

    expect(result.verified).toBe(true);
    expect(result.wordType).toBe('noun');
    expect(result.definitionCount).toBe(1);
  });

  it('accepts a word that is both a noun and a first name (שָׁלוֹם)', () => {
    const html = `
      <a href="https://milog.co.il/שלום/e_4957">שִׁלּוּם - שם עצם, זכר</a>
      <a href="https://milog.co.il/שלום/e_2839">שָׁלוֹם - שם עצם, זכר, שורש: של"מ</a>
      <a href="https://milog.co.il/שלום/e_14083">שָׁלוֹם - שם פרטי</a>
    `;

    const result = parseVerificationResult(html, 'שלום');

    expect(result.verified).toBe(true);
    expect(result.wordType).toBe('noun');
  });

  it('matches game spelling with regular letters at the end (צינ = צִין)', () => {
    const html = `
      <a href="https://milog.co.il/צין/e_1108">צִיֵּן - פועל, שורש: צי"נ, בניין: פיעל</a>
      <a href="https://milog.co.il/צין/e_32875">צִין - שם פרטי</a>
    `;

    const result = parseVerificationResult(html, 'צינ');

    expect(result.verified).toBe(true);
    expect(result.wordType).toBe('verb');
  });

  it('accepts full spelling against a defective-spelling headword (הכול ↔ הַכֹּל)', () => {
    const html = `
      <a href="https://milog.co.il/הכל/e_121103">הַכֹּל - שם עצם, זכר</a>
      <a href="https://milog.co.il/כול_הכבוד/e_45547">כּוֹל הַכָּבוֹד</a>
    `;

    expect(parseVerificationResult(html, 'הכול').verified).toBe(true);
    expect(parseVerificationResult(html, 'הכל').verified).toBe(true);
  });

  it('ignores definitions of other, similar words on the search page', () => {
    // Searching a fragment lists entries for real words that contain it.
    const html = `
      <a href="https://milog.co.il/מעי/e_501">מְעִי - שם עצם, זכר</a>
      <a href="https://milog.co.il/מעט/e_502">מְעַט - תואר הפועל</a>
    `;

    const result = parseVerificationResult(html, 'מע');

    expect(result.verified).toBe(false);
    expect(result.status).toBe('not_found');
    expect(result.definitionCount).toBe(0);
  });
});
