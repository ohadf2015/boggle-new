import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AssignmentCapMeter, shouldShowAssignmentCapUpgradeCta } from '../AssignmentCapMeter';
import { FREE_TIER_LIMITS } from '@/lib/education/freeTierLimits';
import { trackGrowthEvent } from '@/utils/growthTracking';

const LIMIT = FREE_TIER_LIMITS.assignmentsPerClass;

const mockUseTeacherPro = vi.fn();
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => mockUseTeacherPro() }));
const mockUseFreeTierUsage = vi.fn();
vi.mock('@/hooks/useFreeTierUsage', () => ({
  useFreeTierUsage: (...args: unknown[]) => mockUseFreeTierUsage(...args),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, a?: unknown, b?: unknown) => {
      const params = (typeof a === 'object' && a !== null ? a : b) as Record<string, unknown> | undefined;
      return params ? `${k}:${Object.values(params).join(',')}` : k;
    },
    language: 'en',
  }),
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
const mockTrackGrowthEvent = vi.mocked(trackGrowthEvent);
const mockBeaconShown = vi.fn();
const mockBeaconClicked = vi.fn();
vi.mock('@/lib/education/teacherProUpgradeBeacon', () => ({
  beaconTeacherProUpgradeShown: (...args: unknown[]) => mockBeaconShown(...args),
  beaconTeacherProUpgradeClicked: (...args: unknown[]) => mockBeaconClicked(...args),
}));
vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
  } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function usageWith(assignmentCount?: number) {
  return { usage: assignmentCount === undefined ? undefined : { assignmentCount }, settled: true };
}

describe('shouldShowAssignmentCapUpgradeCta', () => {
  it('is false for a Pro teacher even at the cap', () => {
    expect(shouldShowAssignmentCapUpgradeCta(LIMIT, true)).toBe(false);
  });

  it('is false below the approaching line', () => {
    expect(shouldShowAssignmentCapUpgradeCta(LIMIT - 2, false)).toBe(false);
  });

  it('is true one assignment shy of the cap', () => {
    expect(shouldShowAssignmentCapUpgradeCta(LIMIT - 1, false)).toBe(true);
  });

  it('is true at the free-tier assignment cap', () => {
    expect(shouldShowAssignmentCapUpgradeCta(LIMIT, false)).toBe(true);
  });
});

describe('AssignmentCapMeter', () => {
  beforeEach(() => {
    mockTrackGrowthEvent.mockClear();
    mockBeaconShown.mockClear();
    mockBeaconClicked.mockClear();
    mockUseFreeTierUsage.mockReset();
    mockUseTeacherPro.mockReturnValue({
      hasPro: false,
      loading: false,
      accessTrialExpires: null,
      refresh: vi.fn(),
    });
  });

  it('shows the count over the free-tier limit with no CTA below the approaching line', () => {
    mockUseFreeTierUsage.mockReturnValue(usageWith(LIMIT - 2));
    render(<AssignmentCapMeter classroomId="c1" />);
    const count = screen.getByTestId('assignment-cap-count');
    expect(count.textContent).toContain(String(LIMIT - 2));
    expect(count.textContent).toContain(String(LIMIT));
    expect(screen.queryByTestId('assignment-cap-upgrade-cta')).toBeNull();
    expect(mockTrackGrowthEvent).not.toHaveBeenCalledWith('iap_viewed', expect.anything());
  });

  it('renders nothing while the assignment count is unknown — never a false zero', () => {
    mockUseFreeTierUsage.mockReturnValue({ usage: undefined, settled: false });
    const { container } = render(<AssignmentCapMeter classroomId="c1" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing for a Pro teacher', () => {
    mockUseTeacherPro.mockReturnValue({ hasPro: true, loading: false, accessTrialExpires: null, refresh: vi.fn() });
    mockUseFreeTierUsage.mockReturnValue(usageWith(LIMIT));
    const { container } = render(<AssignmentCapMeter classroomId="c1" />);
    expect(container).toBeEmptyDOMElement();
    expect(mockUseFreeTierUsage).toHaveBeenCalledWith('c1', false);
  });

  it('renders nothing until the plan is known, so a paying teacher never sees the free cap', () => {
    mockUseTeacherPro.mockReturnValue({ hasPro: false, loading: true, accessTrialExpires: null, refresh: vi.fn() });
    mockUseFreeTierUsage.mockReturnValue(usageWith(LIMIT));
    const { container } = render(<AssignmentCapMeter classroomId="c1" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the upgrade link one assignment shy of the cap, pointing at the upgrade page', () => {
    mockUseFreeTierUsage.mockReturnValue(usageWith(LIMIT - 1));
    render(<AssignmentCapMeter classroomId="c1" />);
    const cta = screen.getByTestId('assignment-cap-upgrade-cta');
    expect(cta).toHaveAttribute('href', '/en/teacher/upgrade');
    expect(cta).toHaveTextContent('academy.classes.proUnlocks');
    expect(screen.getByTestId('assignment-cap-meter')).toHaveAttribute('data-at-cap', 'false');
    expect(screen.queryByTestId('assignment-cap-heads-up')).toBeNull();
    expect(mockBeaconShown).not.toHaveBeenCalled();
  });

  it('at the cap, labels the ask with the price and says how to free a slot', () => {
    mockUseFreeTierUsage.mockReturnValue(usageWith(LIMIT));
    render(<AssignmentCapMeter classroomId="c1" />);
    expect(screen.getByTestId('assignment-cap-meter')).toHaveAttribute('data-at-cap', 'true');
    const cta = screen.getByTestId('assignment-cap-upgrade-cta');
    expect(cta).toHaveAttribute('href', '/en/teacher/upgrade');
    expect(cta).toHaveTextContent('academy.classes.proCta');
    expect(cta).not.toHaveTextContent('academy.classes.proUnlocks');
    expect(screen.getByTestId('assignment-cap-heads-up')).toHaveTextContent(
      'teacher.classroom.assignmentCapHeadsUpFull',
    );
    expect(mockBeaconShown).toHaveBeenCalledWith(
      expect.objectContaining({
        placement: 'assignment_cap_dashboard',
        reason: 'free_tier_limit',
        count: LIMIT,
        limit: LIMIT,
      }),
    );
  });

  it('fires iap_viewed on impression and landing_cta_clicked on tap, at the cap', () => {
    mockUseFreeTierUsage.mockReturnValue(usageWith(LIMIT));
    render(<AssignmentCapMeter classroomId="c1" source="dashboard" />);
    expect(mockTrackGrowthEvent).toHaveBeenCalledWith('iap_viewed', {
      product: 'teacher_pro',
      source: 'assignment_cap_dashboard',
      assignmentCount: LIMIT,
      limit: LIMIT,
      atCap: true,
    });
    fireEvent.click(screen.getByTestId('assignment-cap-upgrade-cta'));
    expect(mockTrackGrowthEvent).toHaveBeenCalledWith('landing_cta_clicked', {
      cta: 'teacher_pro',
      source: 'assignment_cap_dashboard',
      assignmentCount: LIMIT,
      limit: LIMIT,
      atCap: true,
    });
    expect(mockBeaconClicked).toHaveBeenCalledWith(
      expect.objectContaining({ placement: 'assignment_cap_dashboard', reason: 'free_tier_limit' }),
    );
  });

  it('renders classroomName when provided', () => {
    mockUseFreeTierUsage.mockReturnValue(usageWith(1));
    render(<AssignmentCapMeter classroomId="c1" classroomName="Period 2" />);
    expect(screen.getByTestId('assignment-cap-class-name')).toHaveTextContent('Period 2');
  });

  it('a teacher on a live access trial is not at the cap, matching the server rule', () => {
    mockUseTeacherPro.mockReturnValue({
      hasPro: false,
      loading: false,
      accessTrialExpires: new Date(Date.now() + 3 * 86_400_000).toISOString(),
      refresh: vi.fn(),
    });
    mockUseFreeTierUsage.mockReturnValue(usageWith(LIMIT));
    const { container } = render(<AssignmentCapMeter classroomId="c1" />);
    expect(container).toBeEmptyDOMElement();
  });
});
