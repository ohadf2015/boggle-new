'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { PLAN_MATRIX_ROWS, type PlanMatrixCell } from '@/lib/education/planMatrix';

/**
 * What Teacher Pro includes; beside the free plan, rows aligned, for a teacher who still has one
 * (`keepsFreePlan`, from before the card trial). Everyone else has no free plan to compare with.
 *
 * The upgrade page's two cards each describe a tier in its own words and its own order, so
 * a teacher cannot read across them — the Free card's "Unlimited classes ✗" and the Pro
 * card's "Unlimited classes without cap worry" are the same fact stated twice, unaligned.
 * This is that comparison as a real table, which is the one thing two cards side by side
 * structurally cannot be.
 *
 * Six rows against Kahoot's hundred is deliberate. Their matrix is long because their
 * product is; padding ours with rows both columns tick would make the free tier look
 * arbitrary and the paid one thin. The three shared ticks that ARE here do real work: a
 * column of nothing but crosses reads as a crippled free tier, and ours genuinely is not.
 */
export function PlanComparisonMatrix({ compact = false, keepsFreePlan = false }: { compact?: boolean; keepsFreePlan?: boolean } = {}) {
  const { t } = useLanguage();

  /**
   * `number` prints the cap, `null` is unlimited, a boolean is a tick or a cross. The mark
   * is decorative and hidden; the word beside it carries the meaning. A glyph-only column
   * is silent to a screen reader and blank in any font missing ✓/✗.
   */
  const pad = compact ? 'px-3 py-1.5 text-sm' : 'p-3 sm:p-4';

  function Cell({ value }: { value: PlanMatrixCell }) {
    if (typeof value === 'number') {
      return <span className="font-neo-display font-black text-lg">{value}</span>;
    }
    if (value === null) {
      return (
        <span className="font-neo-display font-black text-edu-lime-ink">
          {t('teacher.subscription.matrix.unlimited')}
        </span>
      );
    }
    return (
      <>
        <span
          data-plan-mark
          aria-hidden="true"
          className={value ? 'text-edu-lime-ink font-black' : 'text-edu-ink/40 font-black'}
        >
          {value ? '✓' : '✗'}
        </span>
        <span className="sr-only">
          {t(
            value
              ? 'teacher.subscription.matrix.included'
              : 'teacher.subscription.matrix.notIncluded',
          )}
        </span>
      </>
    );
  }

  return (
    <section data-testid="plan-comparison-matrix" className={compact ? 'mb-0' : 'mb-12'}>
      <h2
        className={
          compact
            ? 'text-base font-neo-display font-black text-edu-ink text-start mb-2'
            : 'text-2xl sm:text-3xl font-neo-display font-black text-edu-ink text-center mb-6'
        }
      >
        {t('teacher.subscription.matrix.title')}
      </h2>

      {/* Horizontal scroll container, not a squeeze: at 390px three columns of short values
          fit, but a long row label in German-length Swedish or Russian would otherwise force
          the whole page body to scroll sideways. Keep the overflow on the wrapper. */}
      <div className="overflow-x-auto rounded-neo border-2 border-edu-line bg-edu-surface shadow-hard">
        <table className="w-full border-collapse bg-edu-surface text-start">
          <thead>
            <tr className="border-b-2 border-edu-line bg-edu-surface">
              <th
                scope="col"
                className={`${pad} text-start font-neo-display font-black text-edu-ink/80 text-sm sm:text-base`}
              >
                {t('teacher.subscription.matrix.featureColumn')}
              </th>
              {keepsFreePlan ? (
                <th
                  scope="col"
                  className={`${pad} text-center font-neo-display font-black text-edu-ink text-sm sm:text-base`}
                >
                  {t('teacher.subscription.freePlanName')}
                </th>
              ) : null}
              {/* The paid column is the gold one everywhere else on this page; carrying that
                  through means the eye lands on it without the table needing a badge. */}
              <th
                scope="col"
                className={`${pad} text-center font-neo-display font-black bg-neo-yellow text-neo-navy text-sm sm:text-base`}
              >
                {t('teacher.subscription.proPlanName')}
              </th>
            </tr>
          </thead>
          <tbody>
            {PLAN_MATRIX_ROWS.map((row) => (
              <tr key={row.key} className="border-b border-edu-line/15 last:border-b-0">
                <th
                  scope="row"
                  className={`${pad} text-start font-bold text-edu-ink text-sm sm:text-base`}
                >
                  {t(`teacher.subscription.matrix.${row.key}`)}
                </th>
                {keepsFreePlan ? (
                  <td className={`${pad} text-center text-edu-ink`}>
                    <Cell value={row.free} />
                  </td>
                ) : null}
                <td className={`${pad} text-center text-edu-ink bg-neo-yellow/10`}>
                  <Cell value={row.pro} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
