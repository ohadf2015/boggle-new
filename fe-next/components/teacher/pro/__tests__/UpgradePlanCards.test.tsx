import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, p?: Record<string, unknown>) => (p ? `${k}|${Object.values(p).join('|')}` : k),
    language: 'en',
  }),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: React.PropsWithChildren<{ href: string }>) => <a href={href} {...props}>{children}</a>,
}));
const trackUpgrade = vi.fn();
vi.mock('@/lib/education/proFunnelTelemetry', () => ({ trackEduProUpgradeClicked: (...a: unknown[]) => trackUpgrade(...a) }));

import { UpgradePlanCards, type UpgradePlanCardsProps } from '../UpgradePlanCards';
import type { UpgradeViewer } from '@/lib/education/pro/upgradeViewer';

function setup(viewer: UpgradeViewer, extra: Partial<UpgradePlanCardsProps> = {}) {
  const props: UpgradePlanCardsProps = {
    viewer,
    freeFeatures: [{ label: 'free-a', included: true }, { label: 'free-x', included: false }],
    proFeatures: ['pro-a', 'pro-b'],
    showTrial: viewer === 'anon',
    pending: null,
    onTrial: vi.fn(),
    onBuy: vi.fn(),
    onSchool: vi.fn(),
    askSchool: <div data-testid="ask-slot" />,
    ...extra,
  };
  render(<UpgradePlanCards {...props} />);
  return props;
}

describe('UpgradePlanCards free window', () => {
  const endsIn30 = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();

  it("replaces BOTH checkout CTAs with the truthful free-window state when the ask is too early", () => {
    setup('free', {
      showTrial: true,
      accessTrialEndsAt: endsIn30,
      cardAskTiming: 'too_early',
    });
    expect(screen.getByTestId('pricing-free-window')).toBeInTheDocument();
    expect(screen.queryByTestId('pricing-trial-cta')).not.toBeInTheDocument();
    expect(screen.queryByTestId('pricing-buy-cta')).not.toBeInTheDocument();
    expect(screen.getByText('Included in your free trial')).toBeInTheDocument();
    expect(screen.getByText(/no card needed today/)).toBeInTheDocument();
  });

  it('keeps the trial CTA in the last days of the window', () => {
    setup('free', {
      showTrial: true,
      accessTrialEndsAt: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString(),
      cardAskTiming: 'last_days',
    });
    expect(screen.queryByTestId('pricing-free-window')).not.toBeInTheDocument();
    expect(screen.getByTestId('pricing-trial-cta')).toBeInTheDocument();
  });

  it('never shows the free-window state to a Pro teacher or a teacher without a window', () => {
    setup('pro', { accessTrialEndsAt: endsIn30, cardAskTiming: 'too_early' });
    expect(screen.queryByTestId('pricing-free-window')).not.toBeInTheDocument();
  });
});

describe('UpgradePlanCards school price', () => {
  it('shows the indicative school price on the school card', () => {
    setup('free');
    const card = screen.getByTestId('plan-card-school');
    expect(card).toContainElement(screen.getByTestId('school-price'));
    expect(screen.getByTestId('school-price-amount')).toHaveTextContent('$49');
  });
});

describe('UpgradePlanCards', () => {
  it('never tells a logged-out visitor they are on a plan; offers the sample game instead of a free plan', () => {
    setup('anon');
    expect(screen.queryByTestId('pricing-free-current')).not.toBeInTheDocument();
    expect(screen.getByTestId('pricing-sample-cta')).toHaveAttribute('href', '/en/education/access?from=%2Fen%2Fteacher');
    const card = screen.getByTestId('plan-card-free');
    expect(card).toHaveTextContent('Sample game');
    expect(card).toHaveTextContent('no card');
    expect(card).not.toHaveTextContent('teacher.subscription.freePlanName');
    expect(card).not.toHaveTextContent('free-a');
  });

  it('sends a signed-in teacher without a plan to the sample game, and claims no current plan', () => {
    setup('free');
    expect(screen.getByTestId('pricing-sample-cta')).toHaveAttribute('href', '/en/teacher');
    expect(screen.queryByTestId('pricing-free-current')).not.toBeInTheDocument();
  });

  it('offers a teacher signup path back to upgrade for a signed-out visitor', () => {
    setup('anon');
    const link = screen.getByTestId('pricing-teacher-signup');
    expect(link).toHaveAttribute('href', '/en/education/access?from=%2Fen%2Fteacher%2Fupgrade');
    expect(link).toHaveTextContent('eg2Pro.plans.createTeacherAccount');
  });

  it.each(['free', 'pro'] as UpgradeViewer[])('hides the teacher signup link once the visitor is signed in as %s', (viewer) => {
    setup(viewer);
    expect(screen.queryByTestId('pricing-teacher-signup')).toBeNull();
  });

  it.each(['anon', 'free', 'pro', 'loading'] as UpgradeViewer[])('gives the $0 card a price note for %s, like the Pro card has', (viewer) => {
    setup(viewer);
    expect(screen.getByTestId('plan-free-note')).toHaveTextContent('Your own class needs Teacher Pro');
  });

  it('fills the Free card action slot for a Pro teacher instead of leaving it blank', () => {
    setup('pro');
    expect(screen.getByTestId('plan-free-included')).toHaveTextContent('eg2Polish.plans.freeIncluded');
  });

  it('marks Free as current only for a signed-in teacher who keeps the free plan', () => {
    setup('free', { keepsFreePlan: true });
    expect(screen.getByTestId('plan-free-note')).toHaveTextContent('eg2Polish.plans.freeNote');
    expect(screen.getByTestId('plan-card-free')).toHaveTextContent('free-a');
    expect(screen.getByTestId('pricing-free-current')).toBeDisabled();
  });

  it.each(['loading', 'unknown'] as UpgradeViewer[])('claims no current plan while %s', (viewer) => {
    setup(viewer);
    expect(screen.queryByTestId('pricing-free-current')).not.toBeInTheDocument();
    expect(screen.queryByTestId('pricing-pro-current')).not.toBeInTheDocument();
  });

  it('shows the trial first when it is on offer, and still lets them buy outright', () => {
    const props = setup('anon');
    fireEvent.click(screen.getByTestId('pricing-trial-cta'));
    expect(props.onTrial).toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('pricing-paid-cta'));
    expect(props.onBuy).toHaveBeenCalled();
  });

  it('hides the trial when it is not on offer', () => {
    setup('free', { showTrial: false });
    expect(screen.queryByTestId('pricing-trial-cta')).not.toBeInTheDocument();
    expect(screen.getByTestId('pricing-paid-cta')).toBeInTheDocument();
  });

  it('puts the buy button above the feature list, so it is in the first screen', () => {
    setup('free', { showTrial: false });
    const card = screen.getByTestId('plan-card-pro');
    const html = card.innerHTML;
    expect(html.indexOf('pricing-paid-cta')).toBeLessThan(html.indexOf('pro-a'));
  });

  it('shows a Pro teacher their plan and no buy button', () => {
    setup('pro', { showTrial: false });
    expect(screen.getByTestId('pricing-pro-current')).toBeInTheDocument();
    expect(screen.queryByTestId('pricing-paid-cta')).not.toBeInTheDocument();
    expect(screen.queryByTestId('ask-slot')).not.toBeInTheDocument();
  });

  it('isolates the price as left-to-right so RTL cannot scramble "$9 /month"', () => {
    setup('free');
    const price = screen.getByTestId('plan-pro-price');
    expect(price.getAttribute('dir')).toBe('ltr');
    expect(price.tagName.toLowerCase()).toBe('bdi');
  });

  it('routes the school card to the quote tab', () => {
    const props = setup('anon');
    fireEvent.click(screen.getByTestId('plan-school-cta'));
    expect(props.onSchool).toHaveBeenCalled();
  });

  it('tracks the buy tap with its source, and a throwing tracker never blocks checkout', () => {
    trackUpgrade.mockImplementationOnce(() => { throw new Error('analytics down'); });
    const props = setup('free', { showTrial: false });
    fireEvent.click(screen.getByTestId('pricing-paid-cta'));
    expect(trackUpgrade).toHaveBeenCalledWith({ source: 'pricing_page' });
    expect(props.onBuy).toHaveBeenCalledTimes(1);
  });
});

describe('UpgradePlanCards inside the free access trial', () => {
  const soon = () => new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

  it('asks to keep Pro after the free trial instead of a second trial', () => {
    setup('free', { showTrial: true, accessTrialEndsAt: soon() });
    expect(screen.getByTestId('pricing-trial-cta')).toHaveTextContent('Keep Teacher Pro after my free access ends');
    const card = screen.getByTestId('plan-card-pro');
    expect(card).toHaveTextContent('$9/mo starts when your free access ends');
    expect(card).toHaveTextContent('Free until');
    expect(card).not.toHaveTextContent('eg2Pro.plans.trialCta');
    expect(card).not.toHaveTextContent('eg2Pro.plans.trialBadge');
  });

  it('free access trial ended: straight to paid with "Continue with Teacher Pro", no trial wording', () => {
    setup('free', { showTrial: false, accessTrialEnded: true });
    expect(screen.queryByTestId('pricing-trial-cta')).toBeNull();
    expect(screen.getByTestId('pricing-paid-cta')).toHaveTextContent('Continue with Teacher Pro');
    const card = screen.getByTestId('plan-card-pro');
    expect(card).toHaveTextContent('Free trial ended');
    expect(card).toHaveTextContent('$9/mo · Cancel anytime');
    expect(card).not.toHaveTextContent(/eg2Pro\.plans\.trial|7/);
  });

  it('a Pro teacher never sees the trial-ended copy', () => {
    setup('pro', { showTrial: false, accessTrialEnded: true });
    expect(screen.queryByText('Continue with Teacher Pro')).toBeNull();
  });

  it('keeps the normal trial offer without a live access trial', () => {
    setup('free', { showTrial: true, accessTrialEndsAt: new Date(Date.now() - 1000).toISOString() });
    expect(screen.getByTestId('pricing-trial-cta')).toHaveTextContent('eg2Pro.plans.trialCta|7');
  });
});
describe('UpgradePlanCards on one screen', () => {
  it('shows Pro’s first four outcomes and folds the rest under "N more", every feature still in the card', () => {
    setup('free', { showTrial: false, proFeatures: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'] });
    const fold = screen.getByTestId('plan-more-features');
    expect(fold.tagName.toLowerCase()).toBe('details');
    expect(fold).not.toHaveAttribute('open');
    expect(fold).toHaveTextContent('eg2Pro.plans.moreFeatures|3');
    for (const f of ['p5', 'p6', 'p7']) expect(fold).toHaveTextContent(f);
    for (const f of ['p1', 'p2', 'p3', 'p4']) expect(fold).not.toHaveTextContent(f);
  });

  it('adds no fold when Pro has four outcomes or fewer', () => {
    setup('free', { showTrial: false });
    expect(screen.queryByTestId('plan-more-features')).not.toBeInTheDocument();
  });
});

describe('UpgradePlanCards on a tablet', () => {
  it('keeps the plans stacked until there is room for three columns', () => {
    setup('free');
    const grid = screen.getByTestId('pricing-cards');
    expect(grid.className).toMatch(/(^|\s)lg:grid-cols-3(\s|$)/);
    expect(grid.className).not.toMatch(/(^|\s)md:grid-cols-3(\s|$)/);
  });
});

describe('UpgradePlanCards: one Pro button', () => {
  it('given the trial is on offer, when the Pro card renders, then the trial is the only filled button and buying now is a text link', () => {
    setup('free', { showTrial: true });
    const card = screen.getByTestId('plan-card-pro');
    const filled = [...card.querySelectorAll('button')].filter((b) => /\bshadow-hard\b/.test(b.className));
    expect(filled.map((b) => b.dataset.testid)).toEqual(['pricing-trial-cta']);
    expect(screen.getByTestId('pricing-paid-cta').className).toMatch(/\bunderline\b/);
  });

  it('given the plans sit side by side, when the Schools card is short, then it is not stretched to the tallest card', () => {
    setup('free');
    expect(screen.getByTestId('pricing-cards').className).toMatch(/(^|\s)lg:items-start(\s|$)/);
    expect(screen.getByTestId('plan-card-school').innerHTML).not.toMatch(/\bmt-auto\b/);
  });
});

describe('UpgradePlanCards on the sky page', () => {
  it('Then all three plans are cream lipped cards, each named on its own colour tag', () => {
    setup('free', { showTrial: true });
    for (const [id, tag] of [['plan-card-free', 'bg-neo-pink'], ['plan-card-pro', 'bg-neo-yellow'], ['plan-card-school', 'bg-neo-cyan']] as const) {
      const card = screen.getByTestId(id);
      expect(card.className).toContain('edu-card');
      expect(card.className).not.toMatch(/(^|\s)bg-neo-(yellow|purple)(\s|$)/);
      expect(card.querySelector('h2')!.className).toContain(tag);
    }
  });

  it('Then the trial is the one lime button and the school quote is an outlined cream button', () => {
    setup('free', { showTrial: true });
    expect(screen.getByTestId('pricing-trial-cta').className).toMatch(/(^|\s)bg-neo-lime(\s|$)/);
    const quote = screen.getByTestId('plan-school-cta').className;
    expect(quote).toContain('bg-edu-surface');
    expect(quote).not.toMatch(/(^|\s)bg-neo-(lime|yellow)(\s|$)/);
  });
});
