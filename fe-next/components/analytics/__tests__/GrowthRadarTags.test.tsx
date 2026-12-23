// @vitest-environment happy-dom
import React from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GrowthRadarTags from '../GrowthRadarTags';
import { acceptAll, declineAll, resetConsent } from '@/utils/cookieConsent';
import { waitForGrDistinctId } from '@/utils/growthRadarMirror';

vi.mock('next/script', () => ({
  default: ({ src, ...rest }: { src: string; 'data-storage'?: string; 'data-replay'?: string }) => (
    <i data-src={src} data-storage={rest['data-storage']} data-replay={rest['data-replay']} />
  ),
}));

const tag = (name: string) => document.querySelector(`[data-src$="/${name}"]`);
const inZone = (timeZone: string) =>
  vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ timeZone } as Intl.ResolvedDateTimeFormatOptions);

beforeEach(() => {
  localStorage.clear();
  window.gr = { capture: vi.fn(), persist: vi.fn() } as never;
});
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  delete window.gr;
  document.body.innerHTML = '';
});

describe('GrowthRadarTags', () => {
  it('asks first in the EU: no stored id, no replay, old id forgotten', async () => {
    inZone('Europe/Berlin');
    localStorage.setItem('gr_did', 'mi7x2k3a-8f3k2l9q0zp1');
    render(<GrowthRadarTags />);
    expect(tag('gr.js')?.getAttribute('data-storage')).toBe('none');
    expect(tag('gr-replay.js')).toBeNull();
    expect(tag('gr.js')?.getAttribute('data-replay')).toBe('off');
    expect(localStorage.getItem('gr_did')).toBeNull();
    await expect(waitForGrDistinctId(5000)).resolves.toBeNull();
  });

  it('persists and starts replay once the visitor agrees, and forgets on decline', () => {
    inZone('Europe/Berlin');
    render(<GrowthRadarTags />);
    act(() => acceptAll());
    expect((window.gr as unknown as { persist: () => void }).persist).toHaveBeenCalled();
    expect(tag('gr-replay.js')).not.toBeNull();
    localStorage.setItem('gr_did', 'mi7x2k3a-8f3k2l9q0zp1');
    localStorage.setItem('gr_slast', '1');
    const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {});
    act(() => resetConsent());
    act(() => declineAll());
    expect(localStorage.getItem('gr_did')).toBeNull();
    expect(localStorage.getItem('gr_slast')).toBeNull();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(tag('gr-replay.js')).toBeNull();
  });

  it('does not reload when the visitor accepts again after "Manage cookies", or declines the first time', () => {
    inZone('Europe/Berlin');
    const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {});
    const first = render(<GrowthRadarTags />);
    act(() => declineAll());
    first.unmount();
    localStorage.clear();
    render(<GrowthRadarTags />);
    act(() => acceptAll());
    act(() => resetConsent());
    act(() => acceptAll());
    expect(reload).not.toHaveBeenCalled();
  });

  it('leaves visitors outside the consent region as before', () => {
    inZone('Asia/Jerusalem');
    localStorage.setItem('gr_did', 'mi7x2k3a-8f3k2l9q0zp1');
    render(<GrowthRadarTags />);
    expect(tag('gr.js')?.hasAttribute('data-storage')).toBe(false);
    expect(tag('gr-replay.js')).not.toBeNull();
    expect(localStorage.getItem('gr_did')).not.toBeNull();
  });
});
