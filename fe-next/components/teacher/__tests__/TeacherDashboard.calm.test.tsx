import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k), language: 'en', dir: 'ltr' }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' }, profile: { user_role: 'teacher', display_name: 'Dana Levi' }, loading: false }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/en/teacher',
  useSearchParams: () => new URLSearchParams(''),
}));
vi.mock('@/components/education/shell/TeacherAccountMenu', () => ({ TeacherAccountMenu: () => null }));
vi.mock('@/components/teacher/LessonBuilder', () => ({ default: () => null }));
vi.mock('@/components/teacher/assignments', () => ({ AssignmentCreator: () => null }));

let classroomsState: Record<string, unknown>;
vi.mock('@/hooks/useClassroom', () => ({ useClassrooms: () => classroomsState }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => ({ hasPro: false, loading: false, known: true, source: null, refresh: vi.fn() }) }));
vi.mock('@/hooks/useTeacherActivationProgress', () => ({
  useTeacherActivationProgress: () => ({ progress: { inviteCopied: true, liveStarted: true, roomOpened: true, dismissed: false }, ready: true, markInviteCopied: vi.fn(), dismiss: vi.fn() }),
}));
let week: Record<string, unknown>;
vi.mock('@/hooks/useTeacherWeekStats', () => ({ useTeacherWeekStats: () => week }));
vi.mock('@/hooks/useClassStudentPreview', () => ({ useClassStudentPreview: () => null }));
vi.mock('@/hooks/useStudentProgressMetrics', () => ({ useStudentProgressMetrics: () => ({ students: [], isLoading: true, error: null, refresh: vi.fn() }) }));
vi.mock('@/hooks/useVocabularyLesson', () => ({ useLessons: () => ({ lessons: [], isLoading: false, error: null }) }));

vi.mock('../home/HomeSupplyLinks', () => ({ HomeSupplyLinks: () => <div data-testid="home-supplies" /> }));
import TeacherDashboard from '../TeacherDashboard';

const CLASS_A = { id: 'c5b', name: '5B - English', member_count: 28, join_code: 'K7Q2', language: 'en' };
const CLASS_B = { id: 'c4a', name: '4A - Reading', member_count: 26, join_code: 'ZZ11', language: 'en' };
const LIME_FILL = /(^|\s)bg-neo-lime(\/\d+)?(\s|$)/;

/** Lime marks the one main action. Color blocks (pink hero, yellow code, cyan practice) are the approved neo-brutalist look. */
function limeFills(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('[class]')).filter((el) => LIME_FILL.test(el.getAttribute('class') ?? '') && !el.closest('[data-accent-decor]'));
}

beforeEach(() => {
  classroomsState = { classrooms: [CLASS_A], isLoading: false, error: null, refresh: vi.fn() };
  week = {
    status: 'ready',
    summary: { gamesPlayed: 0, totalStudents: 28, activeClasses: 0, lastPlayedAt: { c5b: new Date(Date.now() - 21 * 864e5).toISOString() } },
    insights: [{ id: 'quiet', value: 21 }],
  };
  global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }) as unknown as typeof fetch;
});
afterEach(cleanup);

describe('Teacher Home: one primary, chunky blocks', () => {
  it('Then color comes back as decoration only: accent pieces hold no buttons or links', () => {
    render(<TeacherDashboard />);
    const home = screen.getByTestId('teacher-home');
    for (const decor of home.querySelectorAll('[data-accent-decor]')) expect(decor.querySelector('a,button')).toBeNull();
  });

  it('Given one class and the free Pro entry, Then Start a game is the only lime fill on the page', () => {
    render(<TeacherDashboard />);
    expect(limeFills(screen.getByTestId('teacher-home'))).toEqual([screen.getByTestId('home-start-live')]);
  });

  it('Then the desk is one cream card (no colour slab) and the secondary is an outlined tile whose icon alone is cyan', () => {
    render(<TeacherDashboard />);
    const hero = screen.getByTestId('home-hero');
    expect(hero.className).toContain('edu-card');
    expect(hero.className).not.toMatch(/(^|\s)bg-neo-(pink|purple)(\s|$)/);
    const rehearse = screen.getByTestId('try-as-student');
    expect(rehearse.className).not.toMatch(/(^|\s)bg-neo-cyan(\s|$)/);
    expect(rehearse.className).toContain('[&>svg]:bg-neo-cyan');
    expect(rehearse.className).toContain('border-[3px]');
  });

  it('Then Home has exactly one primary and the class code reads as one letter tile per character', () => {
    render(<TeacherDashboard />);
    expect(screen.getByTestId('teacher-home').querySelectorAll('[data-hero="true"]')).toHaveLength(1);
    expect(screen.getAllByTestId('home-desk-code-tile').map((el) => el.textContent)).toEqual(['K', '7', 'Q', '2']);
    expect(screen.getByTestId('home-desk-code')).toHaveTextContent('K7Q2');
  });

  it('Given three classes, Then the hero switcher picks the class and no class list stacks under the sessions', () => {
    const CLASS_C = { id: 'c9h', name: 'Year 9 Hebrew', member_count: 12, join_code: 'HH99', language: 'he' };
    classroomsState = { ...classroomsState, classrooms: [CLASS_A, CLASS_B, CLASS_C] };
    render(<TeacherDashboard />);
    const home = screen.getByTestId('teacher-home');
    expect(within(home).queryAllByTestId('home-class-row')).toHaveLength(0);
    expect(within(screen.getByTestId('home-hero')).getByRole('button', { name: 'eduShell.home.switchClass' })).toBeInTheDocument();
    const rail = screen.getByTestId('home-session-rail');
    const after = Array.from(home.children).slice(Array.from(home.children).indexOf(rail) + 1);
    expect(after.every((el) => ['home-footer', 'home-supplies'].includes(el.getAttribute('data-testid') ?? ''))).toBe(true);
    expect(limeFills(home)).toEqual([screen.getByTestId('home-start-live')]);
  });

  it('Then the Start button has a shine sweep that sits behind its label', () => {
    render(<TeacherDashboard />);
    const start = screen.getByTestId('home-start-live');
    expect(start.className).toContain('animate-edu-shine');
    expect(start.querySelector(':scope > .edu-shine-track[aria-hidden="true"]')).not.toBeNull();
  });

  it('Then no decorative art sits behind the text and nothing in the hero bobs', () => {
    const { container } = render(<TeacherDashboard />);
    expect(container.innerHTML).not.toContain('teacher-hq-bg');
    expect(screen.getByTestId('home-hero').innerHTML).not.toMatch(/animate-\[edu-mascot-bob/);
  });

  it('Then the class name sits on a pink band in black ink, not a lime headline', () => {
    render(<TeacherDashboard />);
    const title = screen.getByRole('heading', { level: 2, name: '5B - English' });
    expect(title.className).toMatch(/(^|\s)bg-neo-pink(\s|$)/);
    expect(title.className).toMatch(/(^|\s)text-neo-black(\s|$)/);
    expect(title.className).not.toMatch(/text-neo-lime/);
  });

  it('Then the hero carries no insight line or free-class count, only the class and its one Start button', () => {
    render(<TeacherDashboard />);
    const hero = screen.getByTestId('home-hero');
    expect(within(hero).queryByTestId('home-insight')).toBeNull();
    expect(within(hero).queryByTestId('home-class-cap')).toBeNull();
  });

  it('Given a free desk with no roster, Then the ready-made games are one slim row of three links, not big cards', () => {
    render(<TeacherDashboard />);
    const rail = screen.getByTestId('home-session-rail');
    expect(within(rail).getAllByTestId('home-session-chip')).toHaveLength(3);
    expect(within(rail).queryByTestId('home-session-card')).toBeNull();
  });

  it('Then no week stats block shows, while the one Results row sits under the desk on every screen', () => {
    render(<TeacherDashboard />);
    expect(screen.queryByTestId('home-week-games')).toBeNull();
    expect(screen.getByTestId('home-weekly-reports').closest('.max-lg\\:hidden')).toBeNull();
    expect(screen.getByTestId('home-desk-board')).toContainElement(screen.getByTestId('home-weekly-reports'));
    expect(screen.getByTestId('dashboard-pro-offer').closest('.max-lg\\:hidden')).toBeNull();
  });

  it('Given a class nobody has joined, Then weekly numbers, seat meters, supplies and the Pro card wait until a student is in', () => {
    classroomsState = { ...classroomsState, classrooms: [{ ...CLASS_A, member_count: 0 }] };
    render(<TeacherDashboard />);
    expect(screen.queryByTestId('classroom-week-section')).toBeNull();
    expect(screen.queryByTestId('home-footer')).toBeNull();
    expect(screen.queryByTestId('home-supplies')).toBeNull();
    expect(screen.queryByTestId('dashboard-pro-offer')).toBeNull();
    expect(screen.getByTestId('home-session-rail')).toBeInTheDocument();
  });

  it('Given a class with students, Then the weekly numbers, seat meters and the Pro card are there', () => {
    render(<TeacherDashboard />);
    expect(screen.getByTestId('classroom-week-section')).toBeInTheDocument();
    expect(screen.getByTestId('home-supplies')).toBeInTheDocument();
    expect(screen.getByTestId('home-footer')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-pro-offer')).toBeInTheDocument();
  });
});
