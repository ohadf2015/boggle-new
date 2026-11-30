// @vitest-environment happy-dom
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const transitionSpy = vi.hoisted(() => vi.fn());

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return {
    ...actual,
    startTransition: (fn: () => void) => {
      transitionSpy();
      actual.startTransition(fn);
    },
  };
});

vi.mock('next/dynamic', () => ({
  default: () =>
    function StubModal({ isOpen }: { isOpen: boolean }) {
      return isOpen ? <div data-testid="avatar-builder-stub" /> : null;
    },
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, updateProfile: vi.fn(), refreshProfile: vi.fn() }),
}));

vi.mock('@/hooks/useAvatarPremium', () => ({ useAvatarPremium: () => null }));

import { EditAvatarButton } from '../EditAvatarButton';

describe('EditAvatarButton open is non-blocking (INP on /quick-play)', () => {
  beforeEach(() => transitionSpy.mockClear());

  it('opens the avatar editor inside a transition so the tap paints before the editor renders', async () => {
    // Given the hero edit button with the editor closed
    render(<EditAvatarButton t={(k) => k} config={null} onSaved={vi.fn()} />);
    expect(screen.queryByTestId('avatar-builder-stub')).toBeNull();

    // When the visitor taps it
    fireEvent.click(screen.getByTestId('hp-edit-avatar'));

    // Then the open is scheduled as a transition and the editor still opens
    expect(transitionSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByTestId('avatar-builder-stub')).toBeTruthy());
  });
});
