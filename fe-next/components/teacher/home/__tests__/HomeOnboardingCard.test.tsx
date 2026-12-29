import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, within, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { HomeOnboardingCard } from '../HomeOnboardingCard';

const t = (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k);
const HREF = '/en/teacher/classroom/new';

afterEach(() => cleanup());

describe('<HomeOnboardingCard>', () => {
  it('Given a teacher with no class, Then one card with one lime action leads to the quick class setup', () => {
    render(<HomeOnboardingCard href={HREF} t={t} />);
    const card = screen.getByTestId('home-onboarding');
    const ids = within(card).getAllByTestId(/^home-onboarding-step-/).map((el) => el.getAttribute('data-testid'));
    expect(ids).toEqual(['home-onboarding-step-createClass', 'home-onboarding-step-shareCode', 'home-onboarding-step-tryDemo']);
    expect(within(card).getByTestId('home-onboarding-cta')).toHaveAttribute('href', HREF);
    expect(within(card).getAllByRole('link')).toHaveLength(1);
    expect(within(card).queryByRole('button')).toBeNull();
  });

  it('Given a teacher with no class on a phone, Then the steps are labels, not buttons: only the current step is raised and the CTA is phone-sized', () => {
    render(<HomeOnboardingCard href={HREF} t={t} />);
    const shadowed = screen.getAllByTestId(/^home-onboarding-step-/).filter((el) => /(^|\s)shadow-hard/.test(el.className));
    expect(shadowed).toEqual([screen.getByTestId('home-onboarding-step-createClass')]);
    expect(screen.getByTestId('home-onboarding-cta').className.split(/\s+/)).toContain('text-xl');
    expect(screen.getByRole('heading', { name: 'eduShell.onboarding.title' }).className.split(/\s+/)).toContain('text-2xl');
  });

  it('When the class setup is started, Then the page hears about it before the link opens', () => {
    const onStart = vi.fn();
    render(<HomeOnboardingCard href={HREF} onStart={onStart} t={t} />);
    const cta = screen.getByTestId('home-onboarding-cta');
    cta.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(cta);
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
