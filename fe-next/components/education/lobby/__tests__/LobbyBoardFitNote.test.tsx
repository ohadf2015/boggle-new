import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
const { trackMock } = vi.hoisted(() => ({ trackMock: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: trackMock }));

import { LobbyBoardFitNote } from '../LobbyBoardFitNote';

const t = (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k);
const fit = { total: 18, fit: 8, rarelyOnBoard: ['TRIBUTARIO', 'ADMINISTRACION'] };

describe('LobbyBoardFitNote', () => {
  it('given a list that does not fit, when shown, then it says how many words fit and names the long ones', () => {
    render(<LobbyBoardFitNote fit={fit} onQuiz={vi.fn()} onBigBoard={vi.fn()} onKeep={vi.fn()} t={t} />);
    expect(screen.getByTestId('lobby-board-fit-note')).toHaveTextContent('eduShell.host.boardFit.title:{"fit":8,"total":18}');
    expect(screen.getByText('TRIBUTARIO')).toBeInTheDocument();
    expect(screen.getByText('ADMINISTRACION')).toBeInTheDocument();
  });

  it('given the list can be quizzed, when the teacher taps the switch, then Vocab Quiz is picked', () => {
    const onQuiz = vi.fn();
    render(<LobbyBoardFitNote fit={fit} onQuiz={onQuiz} onBigBoard={vi.fn()} onKeep={vi.fn()} t={t} />);
    fireEvent.click(screen.getByTestId('lobby-board-fit-quiz'));
    expect(onQuiz).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('lobby-board-fit-big')).not.toBeInTheDocument();
  });

  it('given the list has no meanings to quiz, when shown, then it offers the big board instead', () => {
    const onBigBoard = vi.fn();
    render(<LobbyBoardFitNote fit={fit} onQuiz={null} onBigBoard={onBigBoard} onKeep={vi.fn()} t={t} />);
    expect(screen.queryByTestId('lobby-board-fit-quiz')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('lobby-board-fit-big'));
    expect(onBigBoard).toHaveBeenCalledTimes(1);
  });

  it('given the teacher keeps the board game, when they tap keep, then the note is dismissed', () => {
    const onKeep = vi.fn();
    render(<LobbyBoardFitNote fit={fit} onQuiz={vi.fn()} onBigBoard={null} onKeep={onKeep} t={t} />);
    fireEvent.click(screen.getByTestId('lobby-board-fit-keep'));
    expect(onKeep).toHaveBeenCalledTimes(1);
    expect(trackMock).toHaveBeenCalledWith('lobby_board_fit_viewed', { fit: 8, total: 18, offer: 'quiz' });
    expect(trackMock).toHaveBeenCalledWith('lobby_board_fit_completed', { action: 'keep', fit: 8, total: 18 });
  });
});
