import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const track = vi.fn();
vi.mock('@/lib/education/proFunnelTelemetry', () => ({ trackPrincipalShareClicked: (...a: unknown[]) => track(...a) }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

import { SendToPrincipal } from '../SendToPrincipal';

describe('SendToPrincipal', () => {
  it('copies the principal-page link and tracks the share', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<SendToPrincipal locale="en" surface="for_schools" />);
    fireEvent.click(screen.getByTestId('send-to-principal-copy'));
    await waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(writeText.mock.calls[0][0]).toContain('https://www.lexiclash.live/en/education/for-principals?src=for_schools');
    expect(track).toHaveBeenCalledWith({ surface: 'for_schools', method: 'copy', locale: 'en' });
  });

  it('email draft carries the link and tracks the click', () => {
    render(<SendToPrincipal locale="sv" surface="for_schools" />);
    const a = screen.getByTestId('send-to-principal-email');
    expect(decodeURIComponent(a.getAttribute('href')!)).toContain('/sv/education/for-schools?src=for_schools');
    fireEvent.click(a);
    expect(track).toHaveBeenCalledWith({ surface: 'for_schools', method: 'email', locale: 'sv' });
  });
});
