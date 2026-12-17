import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

/**
 * A code typed before the join form is live must survive React replacing the
 * server field (client render after a hydration mismatch) or a keystroke that
 * reached no handler. The phone post-deploy smoke on /en/join failed so after the
 * Dec 14 deploy, with the DOM adoption from #2502 already live.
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
import EduSkyLayout from '@/app/[locale]/join/layout';
import {
  JOIN_CODE_CAPTURE_SCRIPT,
  JOIN_CODE_INPUT_ATTR,
  takeTypedJoinCode,
} from '@/lib/education/joinCodeCapture';

// jsdom does not run scripts set through innerHTML; run the page's script by hand, once per file.
new Function(JOIN_CODE_CAPTURE_SCRIPT)();

/** A server field the student types into, as the browser would: value, then an input event. */
function typeIntoServerField(text: string): HTMLInputElement {
  const field = document.createElement('input');
  field.setAttribute(JOIN_CODE_INPUT_ATTR, '');
  document.body.appendChild(field);
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  return field;
}

describe('join code capture script', () => {
  afterEach(() => {
    takeTypedJoinCode();
    document.body.innerHTML = '';
  });

  it('notes what is typed into a code field, and hands it over once', () => {
    typeIntoServerField('abc12');
    expect(takeTypedJoinCode()).toBe('abc12');
    expect(takeTypedJoinCode()).toBe('');
  });

  it('ignores every other field', () => {
    const other = document.createElement('input');
    document.body.appendChild(other);
    other.value = 'Maya';
    other.dispatchEvent(new Event('input', { bubbles: true }));
    expect(takeTypedJoinCode()).toBe('');
  });

  it('is in the join route markup ahead of the form', () => {
    const html = renderToString(<EduSkyLayout><input data-testid="form" /></EduSkyLayout>);
    expect(html.indexOf(JOIN_CODE_CAPTURE_SCRIPT.slice(0, 40))).toBeGreaterThan(-1);
    expect(html.indexOf('<script')).toBeLessThan(html.indexOf('data-testid="form"'));
  });
});

describe('<JoinFlow> when React replaced the field the code was typed into', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    mockResolve.mockResolvedValue({ verdict: 'unverified' });
  });
  afterEach(() => {
    takeTypedJoinCode();
    document.body.innerHTML = '';
  });

  it('Given a full code typed into a server field React discarded, Then the fresh form takes it and the name step opens', async () => {
    typeIntoServerField('ABC123').remove();

    render(<JoinFlow />);

    expect(mockResolve).toHaveBeenCalledWith('ABC123');
    await waitFor(() => expect(screen.getByTestId('join-name-step')).toBeInTheDocument());
    expect(screen.getByTestId('join-code-chip')).toHaveTextContent('ABC123');
  });

  it('Given part of a code typed into a discarded field, Then the cells show it and the step waits', async () => {
    typeIntoServerField('AB').remove();

    render(<JoinFlow />);

    expect(screen.getAllByTestId('join-code-cell').map((c) => c.textContent).join('')).toBe('AB');
    expect(screen.queryByTestId('join-name-step')).not.toBeInTheDocument();
  });
});

describe('<JoinCodeField> once React handles the typing itself', () => {
  afterEach(() => {
    takeTypedJoinCode();
    document.body.innerHTML = '';
  });

  it('a later, fresh field does not bring back a code React already took', () => {
    const onChange = vi.fn();
    const { unmount } = render(<JoinCodeField value="" onChange={onChange} label="code" />);
    const input = screen.getByTestId('join-code-input') as HTMLInputElement;
    // A real input event: the capture script notes it, and React handles it too.
    fireEvent.input(input, { target: { value: 'P45KRT' } });
    expect(onChange).toHaveBeenLastCalledWith('P45KRT');
    unmount();

    // e.g. "type a new code" after an ended class: the field mounts again, empty.
    const fresh = vi.fn();
    render(<JoinCodeField value="" onChange={fresh} label="code" />);
    expect(fresh).not.toHaveBeenCalled();
  });

  it('marks the input for the capture script', () => {
    render(<JoinCodeField value="" onChange={() => {}} label="code" />);
    expect(screen.getByTestId('join-code-input')).toHaveAttribute(JOIN_CODE_INPUT_ATTR);
  });
});
