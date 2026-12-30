import { afterEach, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

const script = vi.hoisted(() => ({ html: '' }));
vi.mock('next/script', () => ({
  default: (props: { dangerouslySetInnerHTML: { __html: string } }) => { script.html = props.dangerouslySetInnerHTML.__html; return null; },
}));

import { GoogleConsentMode } from '@/components/GoogleConsentMode';

afterEach(() => { Reflect.deleteProperty(document, 'referrer'); });

const queueAfter = (referrer: string) => {
  Object.defineProperty(document, 'referrer', { value: referrer, configurable: true });
  render(<GoogleConsentMode />);
  (window as unknown as { dataLayer: unknown[] }).dataLayer = [];
  new Function(script.html)();
  return JSON.stringify((window as unknown as { dataLayer: ArrayLike<unknown>[] }).dataLayer.map((a) => Array.from(a)));
};

it.each(['https://x.test/en/join/SECRET', 'https://x.test/en/multiplayer?room=SECRET', 'https://x.test/he/report/SECRET'])(
  'Google gets the page before without its code: %s', (from) => {
    const queue = queueAfter(from);
    expect(queue).toContain('page_referrer');
    expect(queue).not.toContain('SECRET');
  });

it('leaves any other page before to Google', () => {
  expect(queueAfter('https://www.google.com/')).not.toContain('page_referrer');
});
