import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const { mockJoin, mockResolve, mockUseAuth, mockStoredName } = vi.hoisted(() => ({
  mockStoredName: vi.fn(() => null as string | null),
  mockJoin: vi.fn(),
  mockResolve: vi.fn(),
  mockUseAuth: vi.fn(),
}));

// The waiting panel listens on the class socket; no socket in jsdom.
vi.mock('@/hooks/useActiveClassroomGame', () => ({ useActiveClassroomGame: () => ({ activeGame: null, socket: null, isConnected: false, error: null }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, params?: Record<string, string>) =>
      k === 'eduStudent.join.funNames' ? 'Pixel Panda|Captain Otter|Turbo Toast' : params ? `${k}:${JSON.stringify(params)}` : k,
    dir: 'ltr',
    language: 'en',
  }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: mockUseAuth }));
vi.mock('@/hooks/useJoinClassroom', () => ({ useJoinClassroom: () => ({ joinClassroom: mockJoin }) }));
vi.mock('@/lib/education/telemetry', () => ({ trackEduClassroomJoin: vi.fn(), trackStudentJoinStarted: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/utils/profileStorage', () => ({
  getStoredUsername: mockStoredName,
  setStoredUsername: vi.fn(),
}));
vi.mock('../joinTarget', () => ({ resolveJoinTarget: mockResolve }));

import JoinFlow from '../JoinFlow';

const nameField = () => screen.getByLabelText('education.student.join.nameLabel') as HTMLInputElement;
const goButton = () => screen.getAllByRole('button').find((b) => b.textContent?.includes('education.student.join.flow.go'))!;

describe('<JoinFlow> nickname step polish', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStoredName.mockReturnValue(null);
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    mockResolve.mockResolvedValue({ verdict: 'game', label: 'Ms Levy', gameCode: 'P45KRT' });
  });

  it('Given the name is refused, Then the field stays cream with dark text so the name is still readable', async () => {
    mockJoin.mockResolvedValue({ success: false, code: 'NAME_TAKEN', suggestedName: 'Zoe 2' });
    render(<JoinFlow initialCode="P45KRT" />);
    fireEvent.change(nameField(), { target: { value: 'Zoe' } });
    fireEvent.click(goButton());
    await waitFor(() => expect(nameField()).toHaveAttribute('aria-invalid', 'true'));
    expect(nameField().className).toContain('bg-neo-cream');
    expect(nameField().className).toContain('text-neo-navy');
    expect(nameField().className).not.toMatch(/bg-neo-red\/\d+/);
  });

  it('Given the class is found, Then its confirmation is a white card, not a second lime slab beside LET\'S GO', async () => {
    mockResolve.mockResolvedValue({ verdict: 'classroom', label: 'Ms Levy', classroomId: 'c1' });
    render(<JoinFlow initialCode="P45KRT" />);
    await screen.findByText('Ms Levy');
    const card = screen.getByTestId('join-target-card');
    expect(card.className).toContain('edu-card');
    expect(card.className).not.toMatch(/(^|\s)bg-neo-lime(\s|$)/);
    expect(goButton().className).toMatch(/(^|\s)bg-neo-lime(\s|$)/);
  });

  it('Given a long word in the headline, Then it wraps inside the column instead of running off a phone', async () => {
    render(<JoinFlow initialCode="P45KRT" />);
    await screen.findByText('Ms Levy');
    expect(screen.getByRole('heading', { level: 1 }).className).toMatch(/(^|\s)wrap-break-word(\s|$)/);
  });

  it('Given a refused code, Then the alert uses black ink on red (white on neo-red is 3.5:1)', async () => {
    mockResolve.mockResolvedValue({ verdict: 'invalid' });
    render(<JoinFlow initialCode="ZZZZZ9" />);
    const alert = await screen.findByRole('alert');
    expect(alert.className).toContain('text-neo-black');
    expect(alert.className).not.toContain('text-edu-ink');
  });

  it('Given a saved nickname on this device, Then the invite link asks "Continue as Maya?" before reusing it, never a random one', async () => {
    mockStoredName.mockReturnValue('Maya');
    render(<JoinFlow initialCode="P45KRT" />);
    expect(await screen.findByText(`education.student.join.returning.title:${JSON.stringify({ name: 'Maya' })}`)).toBeInTheDocument();
    expect(mockJoin).not.toHaveBeenCalled();
  });

  it('Given a first-time student, Then the invite link still seeds a fun name', async () => {
    render(<JoinFlow initialCode="P45KRT" />);
    await waitFor(() => expect(['Pixel Panda', 'Captain Otter', 'Turbo Toast']).toContain(nameField().value));
  });

  it('When "surprise me" is tapped, Then a fun classroom-safe name fills the field', () => {
    render(<JoinFlow initialCode="P45KRT" />);
    fireEvent.click(screen.getByRole('button', { name: 'eduStudent.join.surpriseMe' }));
    expect(['Pixel Panda', 'Captain Otter', 'Turbo Toast']).toContain(nameField().value);
  });

  it('When "surprise me" is tapped again, Then it never repeats the name already in the field', () => {
    render(<JoinFlow initialCode="P45KRT" />);
    const dice = screen.getByRole('button', { name: 'eduStudent.join.surpriseMe' });
    for (let i = 0; i < 6; i++) {
      const before = nameField().value;
      fireEvent.click(dice);
      expect(nameField().value).not.toBe(before);
    }
  });

  it('keeps the join at one primary action: the dice is not a second GO', () => {
    render(<JoinFlow initialCode="P45KRT" />);
    const dice = screen.getByRole('button', { name: 'eduStudent.join.surpriseMe' });
    expect(dice).toHaveAttribute('type', 'button');
  });
});
