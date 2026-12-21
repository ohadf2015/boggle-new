import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { EducationFooter } from '../EducationFooter';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'he' }),
}));

describe('EducationFooter', () => {
  it('Given a Hebrew page, Then privacy, terms, refund and contact links are locale-prefixed and the data note shows', () => {
    render(<EducationFooter />);
    expect(screen.getByText('legal.privacyPolicy').closest('a')).toHaveAttribute('href', '/he/legal/privacy');
    expect(screen.getByText('legal.termsOfService').closest('a')).toHaveAttribute('href', '/he/legal/terms');
    expect(screen.getByText('legal.refundPolicy').closest('a')).toHaveAttribute('href', '/he/legal/refund');
    expect(screen.getByText('footer.contact').closest('a')).toHaveAttribute('href', '/he/contact');
    expect(screen.getByText('education.access.footer_note')).toBeInTheDocument();
  });
});
