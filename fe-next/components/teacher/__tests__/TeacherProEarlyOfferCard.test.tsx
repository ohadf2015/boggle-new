import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom';
import { TeacherProEarlyOfferCard } from '../TeacherProEarlyOfferCard';
import { TEACHER_PRO_UPSELL_HERO } from '@/lib/education/pro/teacherProUpsellHero';

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt?: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ''} src={typeof src === 'string' ? src : ''} />
  ),
}));

describe('TeacherProEarlyOfferCard', () => {
  it('renders the light Education card, Higgsfield hero, and starts checkout from the CTA', () => {
    const onActivate = vi.fn();
    render(
      <TeacherProEarlyOfferCard
        testId="early-offer"
        ctaTestId="early-offer-cta"
        title="Try Teacher Pro"
        body="Unlimited classes and live reports."
        ctaLabel="Start your 14-day Teacher Pro trial"
        heroAlt="A colorful cartoon classroom playing a word game with the LexiClash mascot"
        placement="dashboard"
        offer="trial"
        onActivate={onActivate}
      />,
    );
    const card = screen.getByTestId('early-offer');
    expect(card).toHaveAttribute('data-edu-theme', 'sky');
    expect(card).toHaveClass('bg-edu-surface', 'text-edu-ink');
    const img = screen.getByRole('img', {
      name: 'A colorful cartoon classroom playing a word game with the LexiClash mascot',
    });
    expect(img).toHaveAttribute('src', TEACHER_PRO_UPSELL_HERO.src);
    fireEvent.click(screen.getByTestId('early-offer-cta'));
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('reads right to left for a Hebrew teacher', () => {
    render(
      <TeacherProEarlyOfferCard
        testId="early-offer"
        ctaTestId="early-offer-cta"
        title="שדרגו לפרו למורים"
        ctaLabel="התחילו ניסיון"
        heroAlt="כיתה צבעונית"
        dir="rtl"
        onActivate={() => undefined}
      />,
    );
    expect(screen.getByTestId('early-offer')).toHaveAttribute('dir', 'rtl');
  });
});
