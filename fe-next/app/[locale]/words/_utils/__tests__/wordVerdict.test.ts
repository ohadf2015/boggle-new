import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { wordVerdict } from '../wordVerdict';

type Answer = { isValid: boolean; source: string } | number | 'down';
let answers: Record<string, Answer>;
const calls: { url: string; language: string }[] = [];

beforeEach(() => {
  calls.length = 0;
  vi.stubEnv('PORT', '8080');
  vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
    const { language } = JSON.parse(init.body);
    calls.push({ url, language });
    const a = answers[language];
    if (a === 'down') throw new TypeError('fetch failed');
    if (typeof a === 'number') return new Response('{}', { status: a });
    return Response.json(a);
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const yes = { isValid: true, source: 'dictionary' };
const no = { isValid: false, source: 'unknown' };

describe('wordVerdict', () => {
  it('asks this server on the port it listens on', async () => {
    answers = { en: yes };
    expect(await wordVerdict('Rabbit', 'en')).toBe('valid');
    expect(calls).toEqual([{ url: 'http://127.0.0.1:8080/api/dictionary/check', language: 'en' }]);
  });

  it('calls letters that are no word invalid', async () => {
    answers = { en: no, he: no };
    expect(await wordVerdict('zzqx', 'en')).toBe('invalid');
    expect(await wordVerdict('zzqx', 'he')).toBe('invalid');
  });

  it('keeps an English word on another locale, because the word lists there link to it', async () => {
    answers = { en: yes, he: no };
    expect(await wordVerdict('rabbit', 'he')).toBe('valid');
    expect(calls.map((c) => c.language)).toEqual(['en']);
  });

  it('asks the page language only for a word English does not have', async () => {
    answers = { en: no, he: yes };
    expect(await wordVerdict('שלום', 'he')).toBe('valid');
  });

  it('never calls a word invalid when the check itself failed', async () => {
    const failures: Answer[] = ['down', 429, 503, { isValid: false, source: 'not_loaded' }];
    for (const failure of failures) {
      answers = { en: failure, he: no };
      expect(await wordVerdict('rabbit', 'en'), String(failure)).toBe('unknown');
      expect(await wordVerdict('rabbit', 'he'), String(failure)).toBe('unknown');
    }
  });
});
