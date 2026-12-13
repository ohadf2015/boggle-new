// @vitest-environment happy-dom
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const recordRating = vi.fn();
const recordClarity = vi.fn();
const dismiss = vi.fn();
const hookState: { shouldShow: boolean; kind: 'rating' | 'clarity' } = { shouldShow: true, kind: 'rating' };

vi.mock('@/hooks/useGameFeedback', () => ({
  useGameFeedback: () => ({ shouldShow: hookState.shouldShow, kind: hookState.kind, recordRating, recordClarity, dismiss }),
}));
const sendFeedbackNote = vi.fn();
vi.mock('@/lib/feedback/sendFeedbackNote', () => ({
  NOTE_MIN_CHARS: 3,
  NOTE_MAX_CHARS: 500,
  sendFeedbackNote: (...a: unknown[]) => sendFeedbackNote(...a),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));

import GameFeedback from '../GameFeedback';

const props = { surface: 'singleplayer' as const, gameMode: 'classic', language: 'en', eligible: true };

beforeEach(() => {
  recordRating.mockClear();
  recordClarity.mockClear();
  dismiss.mockClear();
  sendFeedbackNote.mockReset();
  hookState.shouldShow = true;
  hookState.kind = 'rating';
});

describe('GameFeedback', () => {
  it('renders the prompt and three rating buttons', () => {
    render(<GameFeedback {...props} />);
    expect(screen.getByText('gameFeedback.prompt')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'gameFeedback.bad' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'gameFeedback.ok' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'gameFeedback.great' })).toBeInTheDocument();
  });

  it('renders nothing when the hook says hidden', () => {
    hookState.shouldShow = false;
    const { container } = render(<GameFeedback {...props} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('records the chosen rating and offers one optional line about it', () => {
    render(<GameFeedback {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.great' }));
    expect(recordRating).toHaveBeenCalledWith('great');
    expect(screen.getByLabelText('gameFeedback.note.greatPrompt')).toBeInTheDocument();
  });

  it('asks what got in the way after a low rating, and Skip sends nothing', () => {
    const { container } = render(<GameFeedback {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.bad' }));
    expect(screen.getByLabelText('gameFeedback.note.badPrompt')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.note.skip' }));
    expect(sendFeedbackNote).not.toHaveBeenCalled();
    expect(container).toBeEmptyDOMElement();
  });

  it('sends the note with the question it answers', async () => {
    sendFeedbackNote.mockResolvedValue(true);
    render(<GameFeedback {...props} surface="mp_round" gameMode="blast" />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.ok' }));
    fireEvent.change(screen.getByLabelText('gameFeedback.note.badPrompt'), { target: { value: 'cut my word short' } });
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.note.send' }));
    expect(sendFeedbackNote).toHaveBeenCalledWith(expect.objectContaining({
      message: 'cut my word short',
      context: { prompt: 'rating_followup', answer: 'ok', surface: 'mp_round', gameMode: 'blast', role: 'player' },
    }));
    expect(await screen.findByText('gameFeedback.note.sent')).toBeInTheDocument();
  });

  it('keeps Send off until a few characters are typed', () => {
    render(<GameFeedback {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.bad' }));
    const send = screen.getByRole('button', { name: 'gameFeedback.note.send' });
    expect(send).toBeDisabled();
    fireEvent.change(screen.getByLabelText('gameFeedback.note.badPrompt'), { target: { value: 'ok' } });
    expect(send).toBeDisabled();
  });

  it('never opens a text box for students on a class round', () => {
    render(<GameFeedback {...props} surface="class_round" />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.bad' }));
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByText('gameFeedback.thanks')).toBeInTheDocument();
  });

  it('on a first game in a mode asks whether it was clear how to play', () => {
    hookState.kind = 'clarity';
    render(<GameFeedback {...props} gameMode="connections" />);
    expect(screen.getByText('gameFeedback.clarity.prompt')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.clarity.no' }));
    expect(recordClarity).toHaveBeenCalledWith(false);
    expect(screen.getByLabelText('gameFeedback.clarity.notePrompt')).toBeInTheDocument();
  });

  it('a clear answer just says thanks', () => {
    hookState.kind = 'clarity';
    render(<GameFeedback {...props} gameMode="connections" />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.clarity.yes' }));
    expect(recordClarity).toHaveBeenCalledWith(true);
    expect(screen.getByText('gameFeedback.thanks')).toBeInTheDocument();
  });

  it('dismisses without recording a rating', () => {
    render(<GameFeedback {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'gameFeedback.dismiss' }));
    expect(dismiss).toHaveBeenCalled();
    expect(recordRating).not.toHaveBeenCalled();
  });
});
