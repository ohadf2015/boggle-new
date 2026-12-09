import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CompetitorHonestyStrip } from '../CompetitorHonestyStrip';
import { HONESTY_STRIPS, type HonestyStripName } from '../competitorHonestyStrips';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en', dir: 'ltr' }),
}));

describe('CompetitorHonestyStrip', () => {
  for (const name of Object.keys(HONESTY_STRIPS) as HonestyStripName[]) {
    for (const locale of ['en', 'he']) {
      it(`${name} renders the same markup (${locale})`, () => {
        const { container } = render(<CompetitorHonestyStrip strip={name} locale={locale} />);
        expect(container.innerHTML).toMatchSnapshot();
      });
    }
  }
});
