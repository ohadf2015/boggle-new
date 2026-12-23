import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const auth = vi.hoisted(() => ({ user: null as { id: string } | null, loading: false, isSupabaseEnabled: true }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/components/multiplayer/useMultiplayerFlowState', () => ({ useMultiplayerFlowState: () => ({ entryView: 'classroom-waiting' }) }));
vi.mock('@/utils/profileStorage', () => ({ getStoredUsername: () => '' }));
vi.mock('next/dynamic', () => ({ default: () => ({ audience }: { audience: string }) => <div data-testid="sign-in" data-audience={audience} /> }));

import EduLiveEntry from '@/components/education/live/EduLiveEntry';
import { clearHostCreateRefusal, setHostCreateRefusal } from '@/app/[locale]/multiplayer/hostCreateRefusal';

const COOKIE = 'sb-127-auth-token.0';
const saveSignIn = () => { document.cookie = `${COOKIE}=x; path=/`; };
const entry = (over: object = {}) => ({ prefilledRoom: '', isJoining: false, defaultLanguage: 'en', handleJoin: vi.fn(), ...over }) as never;
const show = (isHost = true, over: object = {}) =>
  render(<EduLiveEntry entry={entry(over)} urlRoom="AB12CD" isHost={isHost} language="en" t={(key) => key} />);
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe('a teacher whose room does not open', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(auth, { user: null, loading: false, isSupabaseEnabled: true });
    act(() => clearHostCreateRefusal());
  });
  afterEach(() => {
    document.cookie = `${COOKIE}=; path=/; max-age=0`;
    vi.useRealTimers();
  });

  it('signed out: says so at once and offers to sign in, even while an attempt is still running', () => {
    show(true, { isJoining: true });
    expect(screen.getByTestId('edu-live-host-signed-out')).toHaveTextContent('education.errors.signInRequired');
    fireEvent.click(screen.getByTestId('edu-live-host-way-out'));
    expect(screen.getByTestId('sign-in')).toHaveAttribute('data-audience', 'teacher');
  });

  it('a saved sign-in that could not be read is never called signed out', () => {
    saveSignIn();
    show();
    expect(screen.getByTestId('edu-live-connecting')).toBeInTheDocument();
    wait(15_000);
    expect(screen.getByTestId('edu-live-host-sign-in-check')).toHaveTextContent('education.errors.signInCheckFailed');
  });

  it.each(['AUTH_UNVERIFIED', 'AUTH_REQUIRED', 'PLAYER_USERNAME_TAKEN'])('%s with a sign-in here: the check failed, try again', (reason) => {
    auth.user = { id: 'teacher-1' };
    saveSignIn();
    act(() => setHostCreateRefusal({ code: 'AB12CD', reason }));
    show();
    expect(screen.getByTestId('edu-live-host-sign-in-check')).toHaveTextContent('education.errors.signInCheckFailed');
    expect(screen.getByTestId('edu-live-host-way-out')).toHaveTextContent('eduLiveRoom.entry.hostRetry');
  });

  it('no answer: keeps opening for 15 seconds, then offers another try', () => {
    auth.user = { id: 'teacher-1' };
    saveSignIn();
    show();
    wait(14_900);
    expect(screen.getByTestId('edu-live-connecting')).toBeInTheDocument();
    wait(100);
    expect(screen.getByTestId('edu-live-host-no-answer')).toHaveTextContent('errors.notConnected');
  });

  it('while the page is still finding out who this is, it just opens', () => {
    auth.loading = true;
    show();
    expect(screen.getByTestId('edu-live-connecting')).toBeInTheDocument();
  });

  it('a student is never asked to sign in here', () => {
    show(false);
    wait(60_000);
    expect(screen.getByTestId('edu-live-connecting')).toBeInTheDocument();
  });
});
