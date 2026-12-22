import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (key: string) => key, language: 'en' }) }));
vi.mock('@/components/auth/GoogleSignInButton', () => ({ default: () => <button type="button" data-testid="google-btn" /> }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));

import { ClassSaveSheet } from '../ClassSaveSheet';

const KEY = 'lc_class_save';

describe('ClassSaveSheet', () => {
  beforeEach(() => sessionStorage.clear());

  it('stays away from a guest who never asked to save', () => {
    render(<ClassSaveSheet isGuest studentName="Kid" />);
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
  });

  it('offers the sign-in after class and says the score does not move', () => {
    sessionStorage.setItem(KEY, 'exists');
    render(<ClassSaveSheet isGuest studentName="Kid" />);
    expect(screen.getByText('eduLiveRoom.studentResults.existsAfter')).toBeInTheDocument();
    expect(screen.getByTestId('google-btn')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'common.close' }));
    expect(screen.queryByTestId('class-save-sheet')).not.toBeInTheDocument();
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });

  it('switches to the existing-account text when Google turns out to be taken', () => {
    sessionStorage.setItem(KEY, 'later');
    render(<ClassSaveSheet isGuest studentName="Kid" />);
    expect(screen.getByText('eduLiveRoom.studentResults.saveBody')).toBeInTheDocument();
    sessionStorage.setItem(KEY, 'exists');
    act(() => { window.dispatchEvent(new CustomEvent('lc:google-auth-failed')); });
    expect(screen.getByText('eduLiveRoom.studentResults.existsAfter')).toBeInTheDocument();
  });

  it('forgets the request once they have a real account, so the next student on this device is not asked', () => {
    sessionStorage.setItem(KEY, 'later');
    render(<ClassSaveSheet isGuest={false} studentName="Kid" />);
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });
});
