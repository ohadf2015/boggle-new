import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement, ReactNode } from 'react';
import PricingPage from '../page';
import UpgradePage from '../../teacher/upgrade/page';
import UpgradePricingPageClient from '../../teacher/upgrade/PageClient';

vi.mock('next/headers', () => ({ cookies: async () => ({ getAll: () => [] }) }));

function planPageProps(node: ReactNode): Record<string, unknown> | null {
  for (const child of [node].flat(9) as ReactElement<{ children?: ReactNode }>[]) {
    if (!child?.props) continue;
    if (child.type === UpgradePricingPageClient) return child.props as Record<string, unknown>;
    const inside = planPageProps(child.props.children);
    if (inside) return inside;
  }
  return null;
}

describe('the $59 year on both price pages', () => {
  afterEach(() => vi.unstubAllEnvs());
  const params = Promise.resolve({ locale: 'en' });

  it.each([['on sale', 'prod_year', true], ['not set up', '', false]])('%s', async (_name, productId, shown) => {
    vi.stubEnv('POLAR_PRO_YEAR_PRODUCT_ID', productId);
    expect(planPageProps(await PricingPage({ params }))?.yearAvailable).toBe(shown);
    expect(planPageProps(await UpgradePage({ params } as never))?.yearAvailable).toBe(shown);
  });
});
