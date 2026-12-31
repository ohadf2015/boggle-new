/**
 * Pro framing section test — verifies that Teacher Pro is clearly positioned
 * on the landing page with sourced pricing and feature differentiation.
 *
 * The test ensures:
 * - Price is sourced from TEACHER_PRO_PRICE_USD, never hardcoded
 * - The table has one Pro column: no free plan is sold, so no FREE_TIER_LIMITS cap shows
 * - All text uses t() for i18n
 * - Link to /teacher/upgrade (Polar checkout) is present
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { ProFramingSection } from '@/components/education/ProFramingSection';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { en } from '@/translations/en';
import { TEACHER_PRO_YEAR_PRICE_USD, yearSavingPercent } from '@/lib/education/pro/yearPlan';
import { FREE_TIER_LIMITS, TEACHER_PRO_PRICE_USD } from '@/lib/education/freeTierLimits';

describe('ProFramingSection', () => {
  // `initialTranslations` is the dictionary for `initialLanguage` — it is handed straight to
  // `seedTranslationCache(initialLanguage, initialTranslations)` (LanguageContext.tsx:119).
  // Wrapping it as `{{ en }}` nests it one level too deep, so nothing seeds and every `t()`
  // returns its raw key: the component still renders, so it looks like a copy bug rather than
  // a harness bug.
  const renderComponent = () =>
    render(
      <LanguageProvider initialLanguage="en" initialTranslations={en}>
        <ProFramingSection />
      </LanguageProvider>
    );

  it('renders without crashing', () => {
    renderComponent();
    expect(screen.getByRole('heading', { name: /teacher pro/i })).toBeInTheDocument();
  });

  it('displays the correct Pro price sourced from constants', () => {
    renderComponent();
    expect(screen.getAllByText(`$${TEACHER_PRO_PRICE_USD}`).length).toBeGreaterThan(0);
  });

  it('mentions the one-time year with its price and saving', () => {
    renderComponent();
    const note = screen.getByTestId('pro-year-note');
    expect(note).toHaveTextContent(`$${TEACHER_PRO_YEAR_PRICE_USD}`);
    expect(note).toHaveTextContent(`${yearSavingPercent(TEACHER_PRO_PRICE_USD)}%`);
    expect(note.textContent).not.toMatch(/[{}]/);
  });

  it('sells no free plan: one Pro column, without the old free caps', () => {
    renderComponent();
    // New teachers have no free plan, so the table shows only what Teacher Pro includes.
    for (const [id, oldCap] of [
      ['classes', FREE_TIER_LIMITS.classes],
      ['students', FREE_TIER_LIMITS.studentsPerClass],
      ['assignments', FREE_TIER_LIMITS.assignmentsPerClass],
    ] as const) {
      const cells = within(screen.getByTestId(`plan-row-${id}`)).getAllByRole('cell');
      expect(cells).toHaveLength(1);
      expect(cells[0].textContent).toBe(en.teacher.subscription.matrix.unlimited);
      expect(cells[0].textContent).not.toBe(String(oldCap));
    }
    expect(within(screen.getByTestId('plan-table')).queryByText('$0')).toBeNull();
    const table = screen.getByRole('table', { name: en.education.landing.pro.tableTitle });
    expect(table.querySelector('caption')?.textContent).toBe('Teacher Pro features');
  });

  it('Pro lifts the class roster cap, while the live game cap note stays on the page', () => {
    renderComponent();
    const [pro] = within(screen.getByTestId('plan-row-students')).getAllByRole('cell');
    expect(pro.textContent).toBe(en.teacher.subscription.matrix.unlimited);
    expect(screen.queryByText(en.eg6Land.pro.rosterPro)).toBeNull();
  });

  it('does not print the same benefit twice', () => {
    renderComponent();
    const analytics = screen.getAllByText(en.education.landing.pro.analytics);
    expect(analytics).toHaveLength(1);
  });

  it('marks analytics as included in Pro', () => {
    renderComponent();
    const [pro] = within(screen.getByTestId('plan-row-analytics')).getAllByRole('cell');
    expect(pro.textContent).toContain(en.teacher.subscription.matrix.included);
  });

  it('shows every row on a phone (no Pro row hidden below sm)', () => {
    const { container } = renderComponent();
    expect(container.querySelector('[data-testid="plan-table"] .hidden')).toBeNull();
    expect(screen.getByTestId('plan-row-missedPractice')).toBeInTheDocument();
  });

  it('links to /teacher/upgrade for checkout', () => {
    renderComponent();
    // Canonical Polar checkout front door. /pricing remains an alias page but
    // education CTAs should deep-link the money path. Matching on the CTA copy
    // key, not an English "upgrade" word — five of six locales never say that.
    const upgradeLink = screen.getByRole('link', {
      name: en.education.landing.pro.chooseNow,
    });
    expect(upgradeLink).toHaveAttribute('href', expect.stringContaining('teacher/upgrade'));
  });

  it('illustrates the free-vs-Pro comparison with localized alt text', () => {
    renderComponent();

    const art = screen.getByRole('img', { name: /./ });
    expect(art.getAttribute('src') ?? '', 'comparison art is not wired to pro-unlocks').toContain(
      'pro-unlocks',
    );

    // The artwork carries no baked-in text, which is what lets one file serve all six
    // locales — but that only holds if the alt comes from t(). A raw key here means the
    // image is announced to a screen reader as "education.landing.pro.comparisonAlt".
    const alt = art.getAttribute('alt') ?? '';
    expect(alt.length, 'comparison art has an empty alt').toBeGreaterThan(0);
    expect(alt, 'alt is a raw translation key, not copy').not.toContain('education.landing');
  });

  it('uses translation keys for all user-facing text', () => {
    // This is a structure check — the component should use t() for all copy.
    // If this test passes (component renders), it means t() is being called.
    const { container } = renderComponent();
    // The container should have text content, not raw translation keys.
    const textContent = container.textContent;
    expect(textContent).not.toContain('education.landing.pro');
    expect(textContent?.length).toBeGreaterThan(100); // Sanity check it rendered
  });
});
