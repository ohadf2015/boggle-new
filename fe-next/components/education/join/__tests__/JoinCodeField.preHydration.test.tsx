import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { waitFor } from '@testing-library/react';

/**
 * A student on a slow phone can type the whole code before the page has loaded.
 * While hydrating, React keeps the value already in the input and records it as
 * current, so no change event ever fires for it: the cells stayed blank and the
 * step never moved (the phone post-deploy smoke on /en/join failed exactly so on
 * Dec 11 and Dec 12, with no code lookup ever sent). The field now adopts what
 * the server markup holds when it mounts.
 */

const { mockResolve, mockUseAuth } = vi.hoisted(() => ({
  mockResolve: vi.fn(),
  mockUseAuth: vi.fn(),
}));

// The waiting panel listens on the class socket; no socket in jsdom.
vi.mock('@/hooks/useActiveClassroomGame', () => ({ useActiveClassroomGame: () => ({ activeGame: null, socket: null, isConnected: false, error: null }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, dir: 'ltr', language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: mockUseAuth }));
vi.mock('@/hooks/useJoinClassroom', () => ({ useJoinClassroom: () => ({ joinClassroom: vi.fn() }) }));
vi.mock('@/lib/education/telemetry', () => ({
  trackEduClassroomJoin: vi.fn(),
  trackStudentJoinStarted: vi.fn(),
  trackJoinCodeStepRefused: vi.fn(),
}));
vi.mock('@/lib/education/telemetryCore', () => ({ safeCapture: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/utils/profileStorage', () => ({ getStoredUsername: () => null, setStoredUsername: vi.fn() }));
vi.mock('@/lib/education/motion/useEduReducedMotion', () => ({ useEduReducedMotion: () => false }));
vi.mock('../joinTarget', () => ({ resolveJoinTarget: mockResolve }));

import JoinFlow from '../JoinFlow';
import { JoinCodeField } from '../JoinCodeField';

const codeIn = (root: HTMLElement) => root.querySelector('[data-testid="join-code-input"]') as HTMLInputElement;
const cellText = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('[data-testid="join-code-cell"]')).map((c) => c.textContent).join('');

function serverMarkup(node: React.ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToString(node);
  document.body.appendChild(host);
  return host;
}

describe('<JoinCodeField> typed into before hydration', () => {
  let host: HTMLElement | null = null;
  afterEach(() => {
    host?.remove();
    host = null;
  });

  it('Given six characters typed before hydration, When the page hydrates, Then the code is adopted and completes once', async () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    host = serverMarkup(<JoinCodeField value="" onChange={onChange} onComplete={onComplete} label="code" />);
    codeIn(host).value = 'abc123';

    await act(async () => {
      hydrateRoot(host!, <JoinCodeField value="" onChange={onChange} onComplete={onComplete} label="code" />, {
        onRecoverableError: () => {},
      });
    });

    expect(onChange).toHaveBeenCalledWith('ABC123');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('ABC123');
  });

  it('Given part of a code typed before hydration, Then it is adopted without completing', async () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    host = serverMarkup(<JoinCodeField value="" onChange={onChange} onComplete={onComplete} label="code" />);
    codeIn(host).value = 'P4';

    await act(async () => {
      hydrateRoot(host!, <JoinCodeField value="" onChange={onChange} onComplete={onComplete} label="code" />, {
        onRecoverableError: () => {},
      });
    });

    expect(onChange).toHaveBeenCalledWith('P4');
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('Given nothing typed before hydration, Then hydrating reports no change', async () => {
    const onChange = vi.fn();
    host = serverMarkup(<JoinCodeField value="" onChange={onChange} label="code" />);

    await act(async () => {
      hydrateRoot(host!, <JoinCodeField value="" onChange={onChange} label="code" />, {
        onRecoverableError: () => {},
      });
    });

    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('<JoinFlow> code typed before hydration (the /en/join phone smoke)', () => {
  let host: HTMLElement | null = null;
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    mockResolve.mockResolvedValue({ verdict: 'unverified' });
  });
  afterEach(() => {
    host?.remove();
    host = null;
  });

  it('Given a full code typed before hydration, When the page hydrates, Then the cells show it, the lookup runs and the name step opens', async () => {
    host = serverMarkup(<JoinFlow />);
    codeIn(host).value = 'ABC123';

    await act(async () => {
      hydrateRoot(host!, <JoinFlow />, { onRecoverableError: () => {} });
    });

    expect(mockResolve).toHaveBeenCalledWith('ABC123');
    await waitFor(() => expect(host!.querySelector('[data-testid="join-name-step"]')).not.toBeNull());
    expect(host.querySelector('[data-testid="join-code-chip"]')?.textContent).toBe('ABC123');
  });

  it('Given part of a code typed before hydration, Then the typed characters show in the cells and the step waits for the rest', async () => {
    host = serverMarkup(<JoinFlow />);
    codeIn(host).value = 'ABC';

    await act(async () => {
      hydrateRoot(host!, <JoinFlow />, { onRecoverableError: () => {} });
    });
    expect(cellText(host)).toBe('ABC');
    expect(host.querySelector('[data-testid="join-name-step"]')).toBeNull();
  });
});
