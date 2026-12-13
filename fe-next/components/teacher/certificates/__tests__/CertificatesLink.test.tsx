import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CertificatesLink, certificatesHref } from '../CertificatesLink';

const CLASS = '11111111-1111-4111-8111-111111111111';

describe('CertificatesLink', () => {
  it('given a class game, when the href is built, then it points at the certificates page for that class and game', () => {
    expect(certificatesHref('he', CLASS, 'AB12')).toBe(`/he/teacher/certificates?class=${CLASS}&game=AB12`);
  });

  it('given the results screen, when the link renders, then it opens the sheet in its own tab so the room screen never shows it', () => {
    render(<CertificatesLink language="en" classroomId={CLASS} gameCode="AB12" label="Print certificates" />);
    const link = screen.getByTestId('certificates-link');
    expect(link).toHaveAttribute('href', `/en/teacher/certificates?class=${CLASS}&game=AB12`);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(link).toHaveTextContent('Print certificates');
  });
});
