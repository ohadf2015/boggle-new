import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LOGROCKET_OPTIONS } from '../logRocketOptions';

const PAGE = 'https://www.lexiclash.live/en/multiplayer?pin=SECRET&utm_source=mail';

it('hides room codes in page addresses, requests, referrers and answers, and keeps the rest', () => {
  const { browser, network } = LOGROCKET_OPTIONS;
  expect(browser.urlSanitizer(PAGE)).toBe('https://www.lexiclash.live/en/multiplayer?pin=hidden&utm_source=mail');
  expect(browser.urlSanitizer('https://www.lexiclash.live/en/join/SECRET')).toBe('https://www.lexiclash.live/en/join/:token');

  const request = { reqId: 'r1', method: 'POST', url: PAGE, referrer: PAGE, headers: { Referer: PAGE, Accept: '*/*' }, body: JSON.stringify({ page: PAGE, score: 5 }) };
  const sent = network.requestSanitizer(request);
  expect(JSON.stringify(sent)).not.toContain('SECRET');
  expect(sent).toMatchObject({ reqId: 'r1', method: 'POST', headers: { Accept: '*/*' } });
  expect(JSON.parse(sent.body).score).toBe(5);
  expect(request.url).toBe(PAGE);

  expect(network.responseSanitizer({ reqId: 'r1', status: 200, method: 'GET', url: PAGE, headers: {} }).url).not.toContain('SECRET');
});

it('LogRocket starts with these options', () => {
  expect(readFileSync('app/essential-providers.tsx', 'utf8')).toMatch(/LogRocket\.init\([^)]*LOGROCKET_OPTIONS\)/);
});
