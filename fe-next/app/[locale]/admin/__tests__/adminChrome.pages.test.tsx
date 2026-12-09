import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import type { ComponentType } from 'react';

const { h, stub } = vi.hoisted(() => ({
  h: { language: 'en', theme: 'dark' },
  stub: (name: string) => (props: Record<string, unknown>) => {
    const shown = Object.entries(props)
      .filter(([k, v]) => k !== 'children' && (typeof v === 'string' || typeof v === 'number'))
      .map(([k, v]) => `${k}=${v}`)
      .join(' ');
    return <div data-stub={name} data-props={shown || undefined} />;
  },
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'a1', email: 'a@x' },
    profile: { id: 'a1', display_name: 'Admin' },
    isAdmin: true,
    loading: false,
  }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: h.language, t: (k: string) => k }),
}));
vi.mock('@/utils/ThemeContext', () => ({ useTheme: () => ({ theme: h.theme }) }));
vi.mock('@/hooks/useAdminAuth', () => ({ useAdminAuth: () => ({ authToken: 'tok', isLoading: false }) }));
vi.mock('@/hooks/useAdminDashboard', () => ({ useAdminDashboard: () => ({ health: null }) }));
vi.mock('@/lib/supabase', () => ({
  getSession: async () => ({ data: { session: { access_token: 'tok' } } }),
}));

vi.mock('@/components/Header', () => ({ default: stub('Header') }));
vi.mock('@/components/admin/sidebar/AdminSidebar', () => ({ AdminSidebar: stub('AdminSidebar') }));
vi.mock('@/components/admin/sidebar/AdminBottomNav', () => ({ AdminBottomNav: stub('AdminBottomNav') }));
vi.mock('@/components/admin/sidebar/AdminSubNav', () => ({ AdminSubNav: stub('AdminSubNav') }));
vi.mock('@/components/admin/AdminNotificationBell', () => ({ AdminNotificationBell: stub('AdminNotificationBell') }));
vi.mock('@/components/admin/AdminPageHeader', () => ({ AdminPageHeader: stub('AdminPageHeader') }));

vi.mock('@/components/admin/analytics/RetentionHeatmap', () => ({ RetentionHeatmap: stub('RetentionHeatmap') }));
vi.mock('@/components/admin/analytics/EngagementFunnel', () => ({ EngagementFunnel: stub('EngagementFunnel') }));
vi.mock('@/components/admin/analytics/ChurnRiskPanel', () => ({ ChurnRiskPanel: stub('ChurnRiskPanel') }));
vi.mock('@/components/admin/analytics/CountryBreakdown', () => ({ CountryBreakdown: stub('CountryBreakdown') }));
vi.mock('@/components/admin/analytics/AcquisitionSources', () => ({ AcquisitionSources: stub('AcquisitionSources') }));
vi.mock('@/components/admin/analytics/GuestActivityPanel', () => ({ GuestActivityPanel: stub('GuestActivityPanel') }));
vi.mock('@/components/admin/analytics/AuthSessionsPanel', () => ({ AuthSessionsPanel: stub('AuthSessionsPanel') }));
vi.mock('@/components/admin/blocklist/BlockListManager', () => ({ BlockListManager: stub('BlockListManager') }));
vi.mock('@/components/admin/CommunityWordsManager', () => ({ CommunityWordsManager: stub('CommunityWordsManager') }));
vi.mock('@/components/admin/GuestManager', () => ({ GuestManager: stub('GuestManager') }));
vi.mock('@/components/admin/InvalidWordsManager', () => ({ InvalidWordsManager: stub('InvalidWordsManager') }));
vi.mock('@/components/admin/MilogWordsManager', () => ({ MilogWordsManager: stub('MilogWordsManager') }));
vi.mock('@/components/admin/moderation/ModerationQueue', () => ({ ModerationQueue: stub('ModerationQueue') }));
vi.mock('@/components/admin/PlayerManager', () => ({ PlayerManager: stub('PlayerManager') }));
vi.mock('@/components/admin/overview/SystemHealth', () => ({ SystemHealth: stub('SystemHealth') }));
vi.mock('@/components/admin/GamesDiagnostic', () => ({ GamesDiagnostic: stub('GamesDiagnostic') }));
vi.mock('@/components/admin/EmailTestPanel', () => ({ EmailTestPanel: stub('EmailTestPanel') }));
vi.mock('@/components/admin/wikipedia-words', () => ({ WikipediaWordsPanel: stub('WikipediaWordsPanel') }));
vi.mock('@/components/admin/word-bank', () => ({ WordBankPanel: stub('WordBankPanel') }));
vi.mock('@/components/admin/DailyWordManager', () => ({ DailyWordManager: stub('DailyWordManager') }));
vi.mock('@/components/admin/connections-review/ConnectionsReviewPanel', () => ({
  default: stub('ConnectionsReviewPanel'),
}));
vi.mock('@/components/admin/SchoolLeadsQueue', () => ({ SchoolLeadsQueue: stub('SchoolLeadsQueue') }));
vi.mock('@/components/admin/TeacherAccessQueue', () => ({ TeacherAccessQueue: stub('TeacherAccessQueue') }));
vi.mock('@/components/admin/TeacherFunnelPanel', () => ({ TeacherFunnelPanel: stub('TeacherFunnelPanel') }));

import Analytics from '../analytics/PageClient';
import Blocklist from '../blocklist/PageClient';
import Content from '../content/PageClient';
import Dictionary from '../dictionary/PageClient';
import Guests from '../guests/PageClient';
import InvalidWords from '../invalid-words/PageClient';
import MilogWords from '../milog-words/PageClient';
import Moderation from '../moderation/PageClient';
import Players from '../players/PageClient';
import System from '../system/PageClient';
import WikipediaWords from '../wikipedia-words/PageClient';
import WordBank from '../word-bank/PageClient';
import Words from '../words/PageClient';
import ConnectionsReview from '../connections-review/PageClient';
import { PageClient as SchoolLeads } from '../school-leads/PageClient';
import { PageClient as TeacherAccess } from '../teacher-access/PageClient';

const pages: Array<[string, ComponentType]> = [
  ['analytics', Analytics],
  ['blocklist', Blocklist],
  ['content', Content],
  ['dictionary', Dictionary],
  ['guests', Guests],
  ['invalid-words', InvalidWords],
  ['milog-words', MilogWords],
  ['moderation', Moderation],
  ['players', Players],
  ['system', System],
  ['wikipedia-words', WikipediaWords],
  ['word-bank', WordBank],
  ['words', Words],
  ['connections-review', ConnectionsReview],
  ['school-leads', SchoolLeads],
  ['teacher-access', TeacherAccess],
];

// Class order is not rendering-relevant, so compare class sets.
function normalized(el: HTMLElement): string {
  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[class]').forEach((n) => {
    n.setAttribute('class', n.getAttribute('class')!.split(/\s+/).filter(Boolean).sort().join(' '));
  });
  return clone.innerHTML;
}

describe.each(pages)('admin page chrome: %s', (_name, Page) => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}')));
    h.language = 'en';
    h.theme = 'dark';
  });

  it.each([
    ['en', 'dark'],
    ['he', 'light'],
  ])('renders the same markup for an admin (%s, %s)', async (language, theme) => {
    h.language = language;
    h.theme = theme;
    const { container } = render(<Page />);
    await waitFor(() => expect(container.querySelector('main')).not.toBeNull());
    expect(normalized(container)).toMatchSnapshot();
  });
});
