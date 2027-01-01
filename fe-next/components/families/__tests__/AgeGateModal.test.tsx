import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: true, refreshProfile: vi.fn() }) }));
vi.mock('@/hooks/useSocialCapabilities', () => ({ useSocialCapabilities: () => ({ setGuestBirthYear: vi.fn() }) }));

import { AgeGateModal } from '../AgeGateModal';

const onResolved = vi.fn();
async function submitWith(status: number) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status })));
  render(<AgeGateModal isOpen onResolved={onResolved} />);
  fireEvent.change(screen.getByLabelText('familiesSafety.birthYearLabel'), { target: { value: '1990' } });
  fireEvent.click(screen.getByText('familiesSafety.ageGateConfirm'));
}

beforeEach(() => onResolved.mockClear());

describe('AgeGateModal', () => {
  it('says the year is already saved when the server keeps the stored one', async () => {
    await submitWith(403);
    expect(await screen.findByText('familiesSafety.ageGateLocked')).toBeTruthy();
    expect(onResolved).not.toHaveBeenCalled();
  });

  it('asks to try again on any other failure', async () => {
    await submitWith(409);
    expect(await screen.findByText('familiesSafety.ageGateError')).toBeTruthy();
  });
});
