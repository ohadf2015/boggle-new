import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import type { Socket } from 'socket.io-client';
import { HostWordSelector } from '../HostWordSelector';

vi.mock('@/hooks/useWordIntegration', () => ({
  checkWordIntegration: (word: string) => ({ word, canIntegrate: true }),
}));

function fakeSocket() {
  const handlers = new Map<string, (data: unknown) => void>();
  const socket = {
    on: vi.fn((event: string, fn: (data: unknown) => void) => handlers.set(event, fn)),
    off: vi.fn(),
    once: vi.fn(),
    emit: vi.fn(),
  };
  const serverSends = (event: string, data: unknown) => act(() => handlers.get(event)?.(data));
  return { socket, serverSends };
}

const t = (key: string) => key;

describe('HostWordSelector', () => {
  it('lets the host toggle words but offers no save-as-lesson control', () => {
    const { socket, serverSends } = fakeSocket();
    render(
      <HostWordSelector
        socket={socket as unknown as Socket}
        gameCode="ABCD"
        language="en"
        isHost
        gameState="finished"
        allWords={[{ word: 'cat', score: 3 }, { word: 'dog', score: 2 }]}
        t={t}
      />,
    );

    fireEvent.click(screen.getByText('cat'));
    expect(socket.emit).toHaveBeenLastCalledWith('selectVocabularyWord', { word: 'cat', include: true });

    serverSends('vocabularySelectionUpdated', { selectedWords: ['cat'] });
    fireEvent.click(screen.getByText('cat'));
    expect(socket.emit).toHaveBeenLastCalledWith('selectVocabularyWord', { word: 'cat', include: false });

    expect(screen.queryByText(/teacher\.wordSelector\.saveAsLesson/)).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
