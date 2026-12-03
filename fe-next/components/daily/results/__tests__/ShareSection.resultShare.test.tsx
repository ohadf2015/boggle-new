import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('framer-motion', () => ({
  m: { div: ({ children, ...props }: React.ComponentProps<'div'>) => <div {...props}>{children}</div> },
}));
vi.mock('@/components/ui/CoinBalanceBadge', () => ({ CoinBalanceBadge: () => <div /> }));

import { ShareSection, type ShareSectionProps } from '../ShareSection';

const t = (key: string) => key;

function renderWin(overrides: Partial<ShareSectionProps> = {}) {
  const props: ShareSectionProps = {
    show: 'share',
    solved: true,
    onShare: vi.fn(),
    onRetry: vi.fn(),
    canAffordRetry: false,
    retryCost: 50,
    currentCoins: 0,
    t,
    ...overrides,
  };
  render(<ShareSection {...props} />);
  return props;
}

describe('ShareSection – the share row is one Share button', () => {
  it('Given a solve, When the player taps Share, Then the result recap is shared', () => {
    const props = renderWin();
    fireEvent.click(screen.getByRole('button', { name: /wordHunt\.results\.share\b/ }));
    expect(props.onShare).toHaveBeenCalledTimes(1);
  });

  it('Given a solve, Then there is no Challenge or Copy button (unused over 60 days)', () => {
    renderWin();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('Given the share row, Then its label cannot truncate and it does not compete with the next step (no lime)', () => {
    renderWin();
    expect(document.querySelector('.truncate')).toBeNull();
    expect(screen.getByRole('button').className).not.toContain('bg-neo-lime');
  });
});
