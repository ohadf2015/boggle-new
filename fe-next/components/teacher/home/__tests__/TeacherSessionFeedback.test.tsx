// @vitest-environment happy-dom
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const trackGrowthEvent = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => trackGrowthEvent(...a) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'he', dir: 'rtl' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 't1' } }) }));
const sendFeedbackNote = vi.fn();
vi.mock('@/lib/feedback/sendFeedbackNote', () => ({
  NOTE_MIN_CHARS: 3,
  NOTE_MAX_CHARS: 500,
  sendFeedbackNote: (...a: unknown[]) => sendFeedbackNote(...a),
}));

import { TeacherSessionFeedback } from '../TeacherSessionFeedback';
import { noteTeacherClassDay } from '@/lib/feedback/feedbackThrottle';

const DAY = 24 * 60 * 60 * 1000;

beforeEach(() => {
  trackGrowthEvent.mockClear();
  sendFeedbackNote.mockReset();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

function twoRecentClassDays() {
  noteTeacherClassDay(Date.now() - DAY);
  noteTeacherClassDay(Date.now());
}

describe('TeacherSessionFeedback', () => {
  it('stays hidden until the teacher has run classes on two days', () => {
    noteTeacherClassDay(Date.now());
    const { container } = render(<TeacherSessionFeedback />);
    expect(container).toBeEmptyDOMElement();
  });

  it('asks how class went, rates in one tap, then offers a note', () => {
    twoRecentClassDays();
    render(<TeacherSessionFeedback />);
    expect(screen.getByText('gameFeedback.teacher.prompt')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.ok' }));
    expect(trackGrowthEvent).toHaveBeenCalledWith('game_feedback', expect.objectContaining({ surface: 'teacher_session', rating: 'ok' }));
    fireEvent.change(screen.getByLabelText('gameFeedback.teacher.notePrompt'), { target: { value: 'more Hebrew word lists' } });
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.note.send' }));
    expect(sendFeedbackNote).toHaveBeenCalledWith(expect.objectContaining({
      context: { prompt: 'teacher_session', surface: 'teacher_home', answer: 'ok', role: 'teacher' },
      userId: 't1',
    }));
  });

  it('a dismiss closes it and opens the cooldown', () => {
    twoRecentClassDays();
    const { container } = render(<TeacherSessionFeedback />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.dismiss' }));
    expect(container).toBeEmptyDOMElement();
    expect(window.localStorage.getItem('lc_fb_t_last')).not.toBeNull();
    expect(trackGrowthEvent).not.toHaveBeenCalled();
  });
});
