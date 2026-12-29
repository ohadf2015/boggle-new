import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ slow: false }));
vi.mock('@/hooks/useDevicePerformance', () => ({ useDevicePerformance: () => ({ isLowEnd: h.slow }) }));
import { BoardArena } from '../BoardArena';

it('holds the scenery still on a phone found slow while playing', () => {
  const { unmount } = render(<BoardArena comboLevel={4} />);
  expect(screen.getByTestId('board-arena').hasAttribute('data-still')).toBe(false);
  unmount();
  h.slow = true;
  render(<BoardArena comboLevel={4} />);
  expect(screen.getByTestId('board-arena').hasAttribute('data-still')).toBe(true);
});
