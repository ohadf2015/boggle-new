import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ClassLinkEmailRow } from '../ClassLinkEmailRow';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

const beacon = vi.hoisted(() => vi.fn());
vi.mock('@/lib/education/capWallBeacon', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  beaconClassLinkNudge: beacon,
}));

const t = (k: string) => k;

beforeEach(() => {
  beacon.mockReset();
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ ok: true, sentTo: 'teacher@school.edu' }) })));
});
afterEach(() => vi.unstubAllGlobals());

describe('class-link nudge beacon follows the client dedupe', () => {
  it('shows once per class across re-renders, and again when the class changes', () => {
    const { rerender } = render(<ClassLinkEmailRow classroomId="c1" source="teacher_home" t={t} />);
    rerender(<ClassLinkEmailRow classroomId="c1" source="teacher_home" t={t} />);
    rerender(<ClassLinkEmailRow classroomId="c1" source="teacher_home" t={t} />);
    expect(beacon.mock.calls.filter(([a]) => a.action === 'shown')).toEqual([
      [{ action: 'shown', classroomId: 'c1', source: 'teacher_home' }],
    ]);
    rerender(<ClassLinkEmailRow classroomId="c2" source="teacher_home" t={t} />);
    expect(beacon.mock.calls.filter(([a]) => a.action === 'shown').map(([a]) => a.classroomId)).toEqual(['c1', 'c2']);
  });

  it('counts each tap of the send button, like the client event', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, json: async () => null })));
    render(<ClassLinkEmailRow classroomId="c1" source="class_setup" t={t} />);
    fireEvent.click(screen.getByTestId('class-link-email'));
    await screen.findByText('eduShell.home.sendLink.error');
    fireEvent.click(screen.getByTestId('class-link-email'));
    await screen.findByText('eduShell.home.sendLink.error');
    expect(beacon.mock.calls.filter(([a]) => a.action === 'clicked')).toEqual([
      [{ action: 'clicked', classroomId: 'c1', source: 'class_setup' }],
      [{ action: 'clicked', classroomId: 'c1', source: 'class_setup' }],
    ]);
  });
});
