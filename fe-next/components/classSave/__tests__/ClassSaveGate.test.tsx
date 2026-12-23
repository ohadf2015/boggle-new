import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const auth = vi.hoisted(() => ({ user: null as { id: string; is_anonymous?: boolean } | null }));
vi.mock('next/navigation', () => ({ usePathname: () => '/he/student' }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: auth.user, profile: null }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (key: string) => key, language: 'he' }) }));
vi.mock('@/components/auth/GoogleSignInButton', () => ({ default: () => null }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn(), trackSignupFailed: vi.fn() }));
vi.mock('next/dynamic', async () => {
  const { default: Sheet } = await import('../ClassSaveSheet');
  return { default: () => Sheet };
});

import ClassSaveGate from '../ClassSaveGate';
import { noteClassSave } from '@/lib/education/classSave';

describe('ClassSaveGate on the student page', () => {
  beforeEach(() => sessionStorage.clear());

  it('shows a guest what they asked for, and nothing to the student who joins after them', () => {
    noteClassSave('exists', 'kid-1');
    auth.user = { id: 'kid-1', is_anonymous: true };
    const { rerender } = render(<ClassSaveGate />);
    expect(screen.getByTestId('class-save-sheet')).toBeInTheDocument();

    auth.user = null;
    rerender(<ClassSaveGate />);
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();

    auth.user = { id: 'kid-2', is_anonymous: true };
    rerender(<ClassSaveGate />);
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
  });

  it('is gone once Google was added to the same user', () => {
    noteClassSave('later', 'kid-1');
    auth.user = { id: 'kid-1', is_anonymous: false };
    render(<ClassSaveGate />);
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
  });
});
