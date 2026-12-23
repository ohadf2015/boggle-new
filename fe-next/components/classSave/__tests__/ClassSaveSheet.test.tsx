import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const nav = vi.hoisted(() => ({ pathname: '/en/student' }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'kid-1', is_anonymous: true, user_metadata: { full_name: 'Kid' } }, profile: null }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (key: string) => key, language: 'en' }) }));
vi.mock('@/components/auth/GoogleSignInButton', () => ({ default: () => <button type="button" data-testid="google-btn" /> }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn(), trackSignupFailed: vi.fn() }));
const signInWithGoogle = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth/loadAuthClient', () => ({ loadAuthClient: async () => ({ signInWithGoogle }) }));

import ClassSaveSheet from '../ClassSaveSheet';
import { noteClassSave } from '@/lib/education/classSave';

const KEY = 'lc_class_save';
const OPEN = { name: 'eduLiveRoom.studentResults.existsOpen' };
const fail = async (detail?: object, before?: (e: Event) => void) => {
  if (before) window.addEventListener('lc:google-auth-failed', before, { once: true });
  await act(async () => { window.dispatchEvent(new CustomEvent('lc:google-auth-failed', { cancelable: true, detail })); });
};

describe('ClassSaveSheet', () => {
  beforeEach(() => {
    sessionStorage.clear();
    nav.pathname = '/en/student';
    signInWithGoogle.mockReset().mockResolvedValue({ error: null });
  });

  it('stays away from a guest who never asked to save', () => {
    render(<ClassSaveSheet guestId="kid-1" />);
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
  });

  it('is not shown to the next student on the same tab', () => {
    noteClassSave('exists', 'kid-1');
    render(<ClassSaveSheet guestId="kid-2" />);
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
  });

  it('says the account exists and that the score stays, and only its own button opens that account', async () => {
    noteClassSave('exists', 'kid-1');
    render(<ClassSaveSheet guestId="kid-1" />);
    expect(screen.getByText('eduLiveRoom.studentResults.existsAfter')).toBeInTheDocument();
    expect(screen.queryByTestId('google-btn')).not.toBeInTheDocument();
    expect(signInWithGoogle).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', OPEN));
    await waitFor(() => expect(signInWithGoogle).toHaveBeenCalledWith({ leaveGuest: true }));
  });

  it('says so when that account could not be opened, and can be tapped again', async () => {
    signInWithGoogle.mockResolvedValue({ error: { message: 'boom' } });
    noteClassSave('exists', 'kid-1');
    render(<ClassSaveSheet guestId="kid-1" />);
    fireEvent.click(screen.getByRole('button', OPEN));
    expect(await screen.findByRole('alert')).toHaveTextContent('errors.signInFailedRetry');
    expect(screen.getByRole('button', OPEN)).toBeEnabled();
  });

  it('closing it is remembered', () => {
    noteClassSave('later', 'kid-1');
    render(<ClassSaveSheet guestId="kid-1" />);
    expect(screen.getByText('eduLiveRoom.studentResults.saveBody')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'common.close' }));
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });

  it('explains a failed Google save on any page: account taken, or a sentence and a retry', async () => {
    nav.pathname = '/en/profile';
    render(<ClassSaveSheet guestId="kid-1" />);
    await fail({ message: 'server_error' });
    expect(screen.getByRole('alert')).toHaveTextContent('errors.signInFailedRetry');
    expect(screen.getByTestId('google-btn')).toBeInTheDocument();
    await fail({ message: 'identity_already_exists', accountExists: true });
    expect(screen.getByText('eduLiveRoom.studentResults.existsAfter')).toBeInTheDocument();
  });

  it('leaves it to the results card when that card has answered', async () => {
    render(<ClassSaveSheet guestId="kid-1" />);
    await fail({ message: 'server_error' }, (e) => e.preventDefault());
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
  });
});
