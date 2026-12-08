import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const track = vi.hoisted(() => vi.fn());
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: track }));

import { MpResultsReactionBar } from '../MpResultsReactionBar';
import { REACTIONS } from '@/components/game/QuickReactions';

describe('MpResultsReactionBar', () => {
  it('reports each reaction it sends, and not the taps it drops', () => {
    const onSend = vi.fn();
    render(<MpResultsReactionBar onSend={onSend} t={(k) => k} />);
    const first = screen.getByLabelText(REACTIONS[0].labelKey);
    fireEvent.click(first, { timeStamp: 1000 });
    fireEvent.click(first, { timeStamp: 1100 });
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('reaction_sent', { reaction: REACTIONS[0].id, surface: 'mp_results' });
  });
});
