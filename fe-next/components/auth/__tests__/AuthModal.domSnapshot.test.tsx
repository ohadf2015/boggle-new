import { render, fireEvent, waitFor, act } from '@testing-library/react';
import AuthModal from '../AuthModal';

const { mockAuth, platform, crazyGames } = vi.hoisted(() => ({
  mockAuth: {
    signInWithGoogle: vi.fn(),
    signInWithDiscord: vi.fn(),
    signUpWithEmail: vi.fn(),
    signInWithEmail: vi.fn(),
    signInWithMagicLink: vi.fn(),
    sendOtpCode: vi.fn(),
    verifyOtpCode: vi.fn(),
  },
  platform: { native: false },
  crazyGames: { on: false, showAuthPrompt: vi.fn() },
}));

vi.mock('../../../lib/supabase', () => ({
  ...mockAuth,
  resendEmailVerification: vi.fn().mockResolvedValue({ error: null }),
}));

vi.mock('../../../utils/platform', async () => {
  const actual = await vi.importActual<typeof import('../../../utils/platform')>('../../../utils/platform');
  return { ...actual, isNative: () => platform.native };
});

vi.mock('../GoogleSignInButton', () => ({ default: () => <div data-testid="gsi-button" /> }));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, params?: Record<string, string>) => (params ? `${key}:${JSON.stringify(params)}` : key),
    language: 'en',
  }),
}));

vi.mock('@/components/CrazyGamesSDK', () => ({
  useCrazyGames: () => ({ isOnCrazyGamesPlatform: crazyGames.on, showAuthPrompt: crazyGames.showAuthPrompt }),
}));

vi.mock('../../../utils/guestManager', () => ({
  getGuestStatsSummary: () => ({ gamesPlayed: 5, totalScore: 1200 }),
}));

vi.mock('framer-motion', async () => {
  const React = await vi.importActual<typeof import('react')>('react');
  const motionEl = (tag: string) =>
    React.forwardRef(function MotionEl({ children, initial, animate, exit, transition, ...props }: any, ref: any) {
      return React.createElement(tag, { ref, ...props }, children);
    });
  function AnimatePresence({ children }: any) { return children; }
  return {
    m: { div: motionEl('div'), p: motionEl('p'), span: motionEl('span') },
    AnimatePresence,
    useAnimationControls: () => ({ start: () => Promise.resolve() }),
  };
});

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

vi.mock('@/components/ui/Loader', () => ({ Loader: () => <span data-testid="loader">Loading...</span> }));

const onClose = vi.fn();
const html = () => document.body.innerHTML;
const typeEmail = (id: string, value = 'kid@example.com') =>
  fireEvent.change(document.getElementById(id)!, { target: { value } });

describe('AuthModal rendered DOM (characterization)', () => {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;

  beforeEach(() => {
    vi.clearAllMocks();
    platform.native = false;
    crazyGames.on = false;
    delete process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    for (const fn of Object.values(mockAuth)) fn.mockResolvedValue({ error: null });
  });

  afterAll(() => {
    if (clientId === undefined) delete process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    else process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID = clientId;
  });

  it('Given default props, Then the sign-in options and magic-link form render', () => {
    render(<AuthModal isOpen onClose={onClose} />);
    expect(html()).toMatchSnapshot();
  });

  it('Given a Google web client id, Then the GSI button replaces the redirect button', () => {
    process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID = 'client-id';
    render(<AuthModal isOpen onClose={onClose} />);
    expect(html()).toMatchSnapshot();
  });

  it('Given signup mode and guest stats, Then the signup title and stats render', () => {
    render(<AuthModal isOpen onClose={onClose} initialMode="signup" showGuestStats />);
    expect(html()).toMatchSnapshot();
  });

  it('Given an invalid email typed, Then the inline email error renders', () => {
    render(<AuthModal isOpen onClose={onClose} />);
    typeEmail('magic-email-input', 'nope');
    expect(html()).toMatchSnapshot();
  });

  it('Given the password form in signup mode with errors, Then fields, hint slot and toggles render', () => {
    render(<AuthModal isOpen onClose={onClose} initialMode="signup" />);
    fireEvent.click(document.querySelector('form button[type="button"]')!);
    typeEmail('pwd-email-input', 'bad');
    fireEvent.change(document.getElementById('pwd-password-input')!, { target: { value: 'x' } });
    fireEvent.click(document.querySelector('[aria-label="auth.showPassword"]')!);
    expect(html()).toMatchSnapshot();
  });

  it('Given the password form with a signupHref, Then the signup link renders', () => {
    render(<AuthModal isOpen onClose={onClose} signupHref="/en/education/access" />);
    fireEvent.click(document.querySelector('form button[type="button"]')!);
    expect(html()).toMatchSnapshot();
  });

  it('Given a magic link was sent, Then the check-email panel replaces the forms', async () => {
    render(<AuthModal isOpen onClose={onClose} />);
    typeEmail('magic-email-input');
    fireEvent.submit(document.getElementById('magic-email-input')!.closest('form')!);
    await waitFor(() => expect(mockAuth.signInWithMagicLink).toHaveBeenCalledWith('kid@example.com'));
    await waitFor(() => expect(document.querySelector('[role="status"]')).not.toBeNull());
    expect(html()).toMatchSnapshot();
  });

  it('Given the server rejects a password sign-in, Then the error alert renders', async () => {
    mockAuth.signInWithEmail.mockResolvedValue({ error: { message: 'Invalid login credentials' } });
    render(<AuthModal isOpen onClose={onClose} />);
    fireEvent.click(document.querySelector('form button[type="button"]')!);
    typeEmail('pwd-email-input');
    fireEvent.change(document.getElementById('pwd-password-input')!, { target: { value: 'password123' } });
    fireEvent.submit(document.getElementById('pwd-email-input')!.closest('form')!);
    await waitFor(() => expect(document.body.textContent).toContain('auth.invalidCredentials'));
    expect(html()).toMatchSnapshot();
  });

  it('Given native, Then the OTP email step renders and sending moves to the code step', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    platform.native = true;
    render(<AuthModal isOpen onClose={onClose} />);
    expect(html()).toMatchSnapshot('otp email step');
    typeEmail('otp-email-input');
    fireEvent.submit(document.getElementById('otp-email-input')!.closest('form')!);
    await waitFor(() => expect(document.getElementById('otp-code-input')).not.toBeNull());
    fireEvent.change(document.getElementById('otp-code-input')!, { target: { value: '12a3456' } });
    expect(html()).toMatchSnapshot('otp code step');
    fireEvent.submit(document.getElementById('otp-code-input')!.closest('form')!);
    await waitFor(() => expect(mockAuth.verifyOtpCode).toHaveBeenCalledWith('kid@example.com', '123456'));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    await act(async () => { vi.advanceTimersByTime(61_000); });
    vi.useRealTimers();
  });

  it('Given the teacher audience, Then the teacher header renders without a guest exit', () => {
    render(<AuthModal isOpen onClose={onClose} audience="teacher" />);
    expect(html()).toMatchSnapshot();
  });

  it('Given CrazyGames, Then the CrazyGames button renders and the native prompt fires', () => {
    crazyGames.on = true;
    render(<AuthModal isOpen onClose={onClose} />);
    expect(crazyGames.showAuthPrompt).toHaveBeenCalled();
    expect(html()).toMatchSnapshot();
  });
});
