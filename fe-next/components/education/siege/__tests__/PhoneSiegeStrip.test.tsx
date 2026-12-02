import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, dir: 'ltr' }) }));

import { PhoneSiegeStrip } from '../PhoneSiegeStrip';
import { useClassroomSiegeStore } from '@/stores/classroomSiegeStore';
import { createSiege, tick, toView, shoot } from '@/shared/siege/engine';

const fighting = () => tick(createSiege({ seed: 'x', students: 8, roundSeconds: 120, now: 0 }), 6000);

describe('PhoneSiegeStrip', () => {
  beforeEach(() => useClassroomSiegeStore.getState().receiveState(null));

  it('renders nothing outside a siege', () => {
    const { container } = render(<PhoneSiegeStrip socket={null} me="dana" />);
    expect(container.firstChild).toBeNull();
  });

  it('sends the chosen lane to the server and shows it pressed', () => {
    const emit = vi.fn();
    useClassroomSiegeStore.getState().receiveState(toView(fighting()));
    render(<PhoneSiegeStrip socket={{ emit } as never} me="dana" />);
    const lane = screen.getByRole('button', { name: /wordSiege.laneBottom/ });
    fireEvent.click(lane);
    expect(emit).toHaveBeenCalledWith('classroomSiege:aim', { lane: 2 });
    expect(lane.getAttribute('aria-pressed')).toBe('true');
  });

  it("tells the student what their own word did, never someone else's", () => {
    const shot = shoot(fighting(), { username: 'noa', word: 'cat', now: 6000 }).state;
    useClassroomSiegeStore.getState().receiveState(toView(shot));
    const { rerender } = render(<PhoneSiegeStrip socket={null} me="dana" />);
    expect(screen.queryByTestId('phone-siege-pop')).toBeNull();
    rerender(<PhoneSiegeStrip socket={null} me="noa" />);
    expect(screen.getByTestId('phone-siege-pop').textContent).toContain('wordSiege.hit');
  });
});
