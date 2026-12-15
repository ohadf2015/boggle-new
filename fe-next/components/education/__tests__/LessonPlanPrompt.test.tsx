import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const user = { current: { id: 'teacher-1' } as { id: string } | null };
const track = vi.fn();

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: user.current }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k) }),
}));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));

import { LessonPlanPrompt } from '../LessonPlanPrompt';
import { nextLessonDays } from '@/lib/education/lessonPlan';
import { toDatetimeLocal } from '@/lib/education/firstGamePlan';

const K = 'eduLiveRoom.hostResults.lessonPlan';
const firstDay = () => nextLessonDays(new Date(), { language: 'en', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })[0];
const openOther = async () => fireEvent.click(await screen.findByTestId('lesson-plan-other'));
const fetchMock = vi.fn();
const postMock = vi.fn();
const getMock = vi.fn();

const okResponse = (lessonAt: string) => ({ ok: true, status: 200, json: async () => ({ ok: true, lessonAt }) });
const failResponse = () => ({ ok: false, status: 500, json: async () => ({ error: 'save_failed' }) });

function lastBody() {
  const [, init] = postMock.mock.calls.at(-1)!;
  return JSON.parse((init as RequestInit).body as string);
}

beforeEach(() => {
  user.current = { id: 'teacher-1' };
  track.mockReset();
  fetchMock.mockReset();
  postMock.mockReset();
  getMock.mockReset();
  getMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, lessonAt: null }) });
  fetchMock.mockImplementation((url: string, init?: RequestInit) => (init?.method === 'POST' ? postMock(url, init) : getMock(url, init)));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('<LessonPlanPrompt>', () => {
  it('Given no signed-in teacher, When mounted, Then renders nothing and tracks nothing', () => {
    user.current = null;
    const { container } = render(<LessonPlanPrompt classroomId="class-1" />);
    expect(container).toBeEmptyDOMElement();
    expect(track).not.toHaveBeenCalled();
  });

  it('Given a signed-in teacher, When shown and re-rendered, Then asks when the real lesson is and tracks the impression once', async () => {
    const { rerender } = render(<LessonPlanPrompt classroomId="class-1" />);
    expect(await screen.findByRole('heading', { name: `${K}.title` })).toBeInTheDocument();
    rerender(<LessonPlanPrompt classroomId="class-1" />);
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('lesson_plan_prompt_shown', { source: 'practice_results' });
  });

  it('Given the teacher home source, When shown, Then uses the home copy and tracks that source', async () => {
    render(<LessonPlanPrompt classroomId="class-1" source="teacher_home" />);
    expect(await screen.findByRole('heading', { name: `${K}.homeTitle` })).toBeInTheDocument();
    expect(screen.getByText(`${K}.homeBody`)).toBeInTheDocument();
    await waitFor(() => expect(track).toHaveBeenCalledWith('lesson_plan_prompt_shown', { source: 'teacher_home' }));
  });

  it('Given the teacher taps the first school day, When the save succeeds, Then posts that day at 9:00 with the browser timezone, says when the email comes and tracks it', async () => {
    const at = firstDay();
    postMock.mockResolvedValue(okResponse(at.toISOString()));
    render(<LessonPlanPrompt classroomId="class-1" />);
    fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));

    await waitFor(() => expect(screen.getByTestId('lesson-plan-saved')).toBeInTheDocument());
    expect(postMock).toHaveBeenCalledWith('/api/education/lesson-plan', expect.objectContaining({ method: 'POST' }));
    expect(lastBody()).toEqual({
      classroomId: 'class-1',
      lessonAt: at.toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      locale: 'en',
    });
    expect(screen.getByTestId('lesson-plan-saved')).toHaveTextContent(`${K}.saved`);
    expect(track).toHaveBeenCalledWith('lesson_planned', expect.objectContaining({ source: 'practice_results', hours_ahead: expect.any(Number) }));
  });

  it('Given the teacher picks a time, When they tap remind me, Then posts that time', async () => {
    const at = new Date(Date.now() + 3 * 86_400_000);
    at.setSeconds(0, 0);
    postMock.mockResolvedValue(okResponse(at.toISOString()));
    render(<LessonPlanPrompt classroomId="class-1" />);
    await openOther();
    fireEvent.change(screen.getByLabelText(`${K}.pickLabel`), { target: { value: toDatetimeLocal(at) } });
    fireEvent.click(screen.getByTestId('lesson-plan-remind'));
    await waitFor(() => expect(screen.getByTestId('lesson-plan-saved')).toBeInTheDocument());
    expect(lastBody().lessonAt).toBe(at.toISOString());
  });

  it('Given a time ten minutes away, When they tap remind me, Then explains it is too soon and sends nothing', async () => {
    render(<LessonPlanPrompt classroomId="class-1" />);
    await openOther();
    fireEvent.change(screen.getByLabelText(`${K}.pickLabel`), { target: { value: toDatetimeLocal(new Date(Date.now() + 10 * 60_000)) } });
    fireEvent.click(screen.getByTestId('lesson-plan-remind'));
    expect(screen.getByRole('alert')).toHaveTextContent(`${K}.tooSoon`);
    expect(postMock).not.toHaveBeenCalled();
  });

  it('Given the server fails, When saving, Then shows an error with retry, never saved, and retry sends again', async () => {
    postMock.mockResolvedValueOnce(failResponse());
    render(<LessonPlanPrompt classroomId="class-1" />);
    fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(`${K}.error`));
    expect(screen.queryByTestId('lesson-plan-saved')).not.toBeInTheDocument();
    expect(track).not.toHaveBeenCalledWith('lesson_planned', expect.anything());

    postMock.mockResolvedValueOnce(okResponse(firstDay().toISOString()));
    fireEvent.click(screen.getByTestId('lesson-plan-retry'));
    await waitFor(() => expect(screen.getByTestId('lesson-plan-saved')).toBeInTheDocument());
    expect(postMock).toHaveBeenCalledTimes(2);
  });

  it('Given the network drops, When saving, Then shows the error state', async () => {
    postMock.mockRejectedValue(new Error('offline'));
    render(<LessonPlanPrompt classroomId="class-1" />);
    fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(`${K}.error`));
    expect(screen.queryByTestId('lesson-plan-saved')).not.toBeInTheDocument();
  });

  it('Given a 200 without ok, When saving, Then it is treated as a failure', async () => {
    postMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
    render(<LessonPlanPrompt classroomId="class-1" />);
    fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.queryByTestId('lesson-plan-saved')).not.toBeInTheDocument();
  });

  it('Given a saved plan, When the teacher taps change, Then the choices come back', async () => {
    postMock.mockResolvedValue(okResponse(firstDay().toISOString()));
    render(<LessonPlanPrompt classroomId="class-1" />);
    fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));
    await waitFor(() => expect(screen.getByTestId('lesson-plan-saved')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: `${K}.change` }));
    expect(screen.getByTestId('lesson-plan-day-0')).toBeInTheDocument();
  });

  it('Given a save in flight, When rendered, Then both buttons are disabled and marked busy', async () => {
    let resolve: (v: unknown) => void = () => {};
    postMock.mockReturnValue(new Promise((r) => (resolve = r)));
    render(<LessonPlanPrompt classroomId="class-1" />);
    fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));
    expect(screen.getByTestId('lesson-plan-day-0')).toBeDisabled();
    expect(screen.getByTestId('lesson-plan-day-2')).toBeDisabled();
    expect(screen.getByTestId('lesson-plan')).toHaveAttribute('aria-busy', 'true');
    resolve(okResponse(firstDay().toISOString()));
    await waitFor(() => expect(screen.getByTestId('lesson-plan-saved')).toBeInTheDocument());
  });

  it('Given the existing plan is still loading, When mounted, Then nothing renders that could flip', () => {
    getMock.mockReturnValue(new Promise(() => {}));
    const { container } = render(<LessonPlanPrompt classroomId="class-1" />);
    expect(container).toBeEmptyDOMElement();
    expect(getMock).toHaveBeenCalledWith('/api/education/lesson-plan?classroomId=class-1', undefined);
  });

  it('Given a plan already saved for this class, When mounted, Then starts in the saved state with Change, without asking again', async () => {
    getMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, lessonAt: firstDay().toISOString() }) });
    render(<LessonPlanPrompt classroomId="class-1" />);
    expect(await screen.findByTestId('lesson-plan-saved')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `${K}.change` })).toBeInTheDocument();
    expect(screen.queryByTestId('lesson-plan-day-0')).toBeNull();
    expect(track).not.toHaveBeenCalledWith('lesson_plan_prompt_shown', expect.anything());
  });

  it.each([
    ['a 500', () => getMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({ error: 'read_failed' }) })],
    ['a network drop', () => getMock.mockRejectedValue(new Error('offline'))],
  ])('Given the plan read fails with %s, When mounted, Then it falls back to the ask, never to saved', async (_label, fail) => {
    fail();
    render(<LessonPlanPrompt classroomId="class-1" />);
    expect(await screen.findByTestId('lesson-plan-day-0')).toBeInTheDocument();
    expect(screen.queryByTestId('lesson-plan-saved')).toBeNull();
  });

  it.each([
    ['too_soon', 'tooSoon'],
    ['too_far', 'tooFar'],
  ])('Given the server answers 400 %s, When saving, Then shows that message with no retry', async (code, key) => {
    postMock.mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: code }) });
    render(<LessonPlanPrompt classroomId="class-1" />);
    fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(`${K}.${key}`));
    expect(screen.queryByTestId('lesson-plan-retry')).toBeNull();
    expect(screen.queryByTestId('lesson-plan-saved')).toBeNull();
  });

  describe('on the class invite screen', () => {
    it('Given source class_setup, When shown, Then asks about the next lesson with this class, not the rehearsal, and tracks that source', async () => {
      render(<LessonPlanPrompt classroomId="class-1" source="class_setup" />);
      expect(await screen.findByRole('heading', { name: `${K}.setupTitle` })).toBeInTheDocument();
      expect(screen.getByTestId('lesson-plan')).toHaveTextContent(`${K}.setupBody`);
      expect(screen.queryByText(`${K}.title`)).toBeNull();
      await waitFor(() => expect(track).toHaveBeenCalledWith('lesson_plan_prompt_shown', { source: 'class_setup' }));
    });

    it('Given source class_setup, When the teacher saves tomorrow at 9, Then the plan is stored for this class and tracked as class_setup', async () => {
      const at = firstDay();
      postMock.mockResolvedValue(okResponse(at.toISOString()));
      render(<LessonPlanPrompt classroomId="class-1" source="class_setup" />);
      fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));
      await waitFor(() => expect(screen.getByTestId('lesson-plan-saved')).toBeInTheDocument());
      expect(lastBody()).toMatchObject({ classroomId: 'class-1', lessonAt: at.toISOString() });
      expect(track).toHaveBeenCalledWith('lesson_planned', expect.objectContaining({ source: 'class_setup' }));
    });

    it('Given a className, When rendered, Then the section carries it so the slot can place it', async () => {
      render(<LessonPlanPrompt classroomId="class-1" source="class_setup" className="lg:col-span-2" />);
      expect(await screen.findByTestId('lesson-plan')).toHaveClass('lg:col-span-2');
    });
  });

  describe('Plan your first class: the booked invite', () => {
    const withClass = (lessonAt: string | null) =>
      getMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, lessonAt, classroom: { name: 'Room 4B', joinCode: 'ABC123' } }) });

    it('Given the rehearsal ends and the teacher books tomorrow at 9, When it saves, Then the calendar invite and class link appear', async () => {
      withClass(null);
      const at = firstDay();
      postMock.mockResolvedValue(okResponse(at.toISOString()));
      render(<LessonPlanPrompt classroomId="class-1" />);
      fireEvent.click(await screen.findByTestId('lesson-plan-day-0'));
      expect(await screen.findByTestId('lesson-plan-invite')).toBeInTheDocument();
      expect(screen.getByTestId('lesson-plan-google')).toBeInTheDocument();
      expect(screen.getByTestId('lesson-plan-link')).toHaveTextContent('/en/join/ABC123');
    });

    it('Given a class already booked, When the rehearsal ends, Then the booked invite shows straight away and no ask is tracked', async () => {
      withClass(new Date(Date.now() + 86_400_000).toISOString());
      render(<LessonPlanPrompt classroomId="class-1" />);
      expect(await screen.findByTestId('lesson-plan-invite')).toBeInTheDocument();
      expect(track).not.toHaveBeenCalledWith('lesson_plan_prompt_shown', expect.anything());
    });

    it('Given the class-ready screen, When booked, Then the same calendar invite and class link show there', async () => {
      withClass(new Date(Date.now() + 86_400_000).toISOString());
      render(<LessonPlanPrompt classroomId="class-1" source="class_setup" />);
      expect(await screen.findByTestId('lesson-plan-invite')).toBeInTheDocument();
    });

    it('Given the class details are missing, When booked, Then the plain saved line shows', async () => {
      render(<LessonPlanPrompt classroomId="class-1" />);
      await screen.findByTestId('lesson-plan-day-0');
      postMock.mockResolvedValue(okResponse(firstDay().toISOString()));
      fireEvent.click(screen.getByTestId('lesson-plan-day-0'));
      expect(await screen.findByTestId('lesson-plan-saved')).toBeInTheDocument();
      expect(screen.queryByTestId('lesson-plan-invite')).toBeNull();
    });

    it('Given booked-only and nothing booked, When loaded, Then renders nothing and tracks nothing', async () => {
      withClass(null);
      const { container } = render(<LessonPlanPrompt classroomId="class-1" source="teacher_home" bookedOnly />);
      await waitFor(() => expect(getMock).toHaveBeenCalled());
      await new Promise((r) => setTimeout(r, 0));
      expect(container).toBeEmptyDOMElement();
      expect(track).not.toHaveBeenCalled();
    });

    it('Given booked-only and a booked class, When the teacher taps Change, Then the time picker stays open', async () => {
      withClass(new Date(Date.now() + 86_400_000).toISOString());
      render(<LessonPlanPrompt classroomId="class-1" source="teacher_home" bookedOnly />);
      expect(await screen.findByTestId('lesson-plan-invite')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: `${K}.change` }));
      expect(screen.getByTestId('lesson-plan-day-0')).toBeInTheDocument();
    });
  });

  describe('one next step: the day', () => {
    it('Given the ask, When shown, Then it offers three school days and keeps the exact date behind "another day"', async () => {
      render(<LessonPlanPrompt classroomId="class-1" source="teacher_home" />);
      expect(await screen.findAllByTestId(/^lesson-plan-day-\d$/)).toHaveLength(3);
      expect(screen.queryByTestId('lesson-plan-remind')).toBeNull();
      await openOther();
      expect(screen.getByTestId('lesson-plan-remind')).toBeInTheDocument();
    });

    it('Given the teacher sets the lesson time, When they tap a day, Then that day is booked at that time', async () => {
      postMock.mockResolvedValue(okResponse(firstDay().toISOString()));
      render(<LessonPlanPrompt classroomId="class-1" source="class_setup" />);
      fireEvent.change(await screen.findByLabelText(`${K}.startsAt`), { target: { value: '13:45' } });
      fireEvent.click(screen.getByTestId('lesson-plan-day-1'));
      await waitFor(() => expect(postMock).toHaveBeenCalled());
      const at = new Date(lastBody().lessonAt);
      expect([at.getHours(), at.getMinutes()]).toEqual([13, 45]);
    });

    it('Given no lime button of its own, When shown on Home, Then it does not compete with Start a game', async () => {
      render(<LessonPlanPrompt classroomId="class-1" source="teacher_home" />);
      const card = await screen.findByTestId('lesson-plan');
      for (const button of card.querySelectorAll('button')) expect(button.className).not.toMatch(/(^|\s)bg-neo-lime(\s|$)/);
    });
  });

  describe('the class link by email', () => {
    const post = (body: unknown, ok = true) => postMock.mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => body });

    it.each(['class_setup', 'teacher_home'] as const)('Given %s, When the teacher taps the quiet link, Then the class link is emailed and the address is shown', async (source) => {
      post({ ok: true, sentTo: 'ms@school.test' });
      render(<LessonPlanPrompt classroomId="class-1" source={source} />);
      fireEvent.click(await screen.findByTestId('class-link-email'));
      expect(await screen.findByTestId('class-link-status')).toHaveTextContent('eduShell.home.sendLink.sent:{"email":"ms@school.test"}');
      expect(postMock).toHaveBeenCalledWith('/api/education/class-link', expect.objectContaining({ method: 'POST' }));
    });

    it('Given the send fails, Then it says so and can be tried again', async () => {
      post({ error: 'x' }, false);
      render(<LessonPlanPrompt classroomId="class-1" source="teacher_home" />);
      fireEvent.click(await screen.findByTestId('class-link-email'));
      expect(await screen.findByTestId('class-link-status')).toHaveTextContent('eduShell.home.sendLink.error');
      expect(screen.getByTestId('class-link-email')).toBeEnabled();
    });

    it('Given the end of a practice round, Then the link is not offered there (the bar above already does)', async () => {
      render(<LessonPlanPrompt classroomId="class-1" />);
      await screen.findByTestId('lesson-plan-day-0');
      expect(screen.queryByTestId('class-link-email')).toBeNull();
    });
  });
});
