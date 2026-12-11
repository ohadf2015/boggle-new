import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MpReadyAvatars } from '../MpReadyAvatars';

vi.mock('@/components/Avatar', () => ({ __esModule: true, default: () => <span data-testid="avatar" /> }));

const t = (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k);

describe('MpReadyAvatars', () => {
  it('Given who is in, Then their avatars light up, the rest stay dim, and the count is announced', () => {
    render(
      <MpReadyAvatars
        players={[
          { username: 'Maya', ready: true, isMe: false },
          { username: 'Me', ready: false, isMe: true },
        ]}
        ready={1}
        total={2}
        t={t}
      />,
    );
    const strip = screen.getByTestId('mp-ready-avatars');
    expect(strip.getAttribute('role')).toBe('status');
    expect(strip.textContent).toContain('mpUi.results.readyCount:{"ready":1,"total":2}');
    const seats = screen.getAllByTestId('mp-ready-seat');
    expect(seats.map((s) => s.getAttribute('data-ready'))).toEqual(['true', 'false']);
    expect(seats[0].getAttribute('aria-label')).toBe('mpUi.results.playerReady:{"name":"Maya"}');
    expect(seats[1].getAttribute('aria-label')).toBe('mpUi.results.playerWaiting:{"name":"Me"}');
  });

  it('Given nobody readies (a solo room with the host only), Then nothing renders', () => {
    const { container } = render(<MpReadyAvatars players={[]} ready={0} total={0} t={t} />);
    expect(container.firstChild).toBeNull();
  });

  it('Given a big room, Then a few seats show and the rest fold into +N', () => {
    const players = Array.from({ length: 10 }, (_, i) => ({ username: `p${i}`, ready: i % 2 === 0, isMe: i === 9 }));
    render(<MpReadyAvatars players={players} ready={5} total={10} t={t} />);
    const seats = screen.getAllByTestId('mp-ready-seat');
    expect(seats.length).toBeLessThanOrEqual(5);
    expect(seats.some((s) => s.getAttribute('aria-label')?.includes('p9'))).toBe(true);
    expect(screen.getByTestId('mp-ready-more').textContent).toBe('+5');
  });
});
