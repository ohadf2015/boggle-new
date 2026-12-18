import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

let reduced = false;
vi.mock('@/components/education/motion', async (orig) => ({
  ...(await orig<typeof import('@/components/education/motion')>()),
  useReducedMotionSafe: () => reduced,
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, p?: Record<string, unknown>) => (p ? `${k}|${Object.values(p).join('|')}` : k),
    language: 'en',
  }),
}));

import { ProStage, STAGE_SCENE_MS } from '../ProStage';

const selected = () => screen.getAllByRole('tab').findIndex((el) => el.getAttribute('aria-selected') === 'true');

describe('ProStage', () => {
  beforeEach(() => { reduced = false; vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('opens on the word heatmap and says the data is a sample', () => {
    render(<ProStage />);
    expect(selected()).toBe(0);
    expect(screen.getAllByTestId('pro-stage-cell')).toHaveLength(20);
    expect(screen.getByText('eg2Pro.sample.badge')).toBeInTheDocument();
  });

  it('plays the three screens once, then rests on the first', () => {
    render(<ProStage />);
    const seen = [selected()];
    for (let i = 0; i < 5; i += 1) {
      act(() => { vi.advanceTimersByTime(STAGE_SCENE_MS); });
      seen.push(selected());
    }
    expect(seen).toEqual([0, 1, 2, 0, 0, 0]);
  });

  it('stops moving by itself once the teacher picks a screen', () => {
    render(<ProStage />);
    fireEvent.click(screen.getAllByRole('tab')[2]);
    act(() => { vi.advanceTimersByTime(STAGE_SCENE_MS * 3); });
    expect(selected()).toBe(2);
  });

  it('never advances by itself with reduced motion', () => {
    reduced = true;
    render(<ProStage />);
    act(() => { vi.advanceTimersByTime(STAGE_SCENE_MS * 3); });
    expect(selected()).toBe(0);
  });
});
