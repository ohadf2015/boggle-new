import React from 'react';
import { act, render } from '@testing-library/react';
import { HuntLifeFlight } from '../HuntLifeFlight';

function anchors() {
  const from = document.createElement('span');
  from.dataset.testid = 'hunt-stage-points';
  const heart = document.createElement('div');
  heart.dataset.testid = 'life-bar-heart';
  document.body.append(from, heart);
  return { from, heart };
}

describe('HuntLifeFlight', () => {
  let animate: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    document.body.innerHTML = '';
    animate = vi.fn(() => ({ finished: new Promise(() => {}), cancel: vi.fn() }));
    Element.prototype.animate = animate as unknown as Element['animate'];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0; });
  });

  it('Given a word buys life, Then a heart flies from the stage payout to the life bar', async () => {
    anchors();
    const { rerender } = render(<HuntLifeFlight seq={1} amount={null} calm={false} />);
    rerender(<HuntLifeFlight seq={2} amount={7} calm={false} />);
    await act(() => new Promise((r) => setTimeout(r, 5)));
    const flight = document.querySelector('[data-testid="hunt-life-flight"]');
    expect(flight?.textContent).toContain('+7');
    expect(animate).toHaveBeenCalled();
  });

  it('Given calm motion, Then nothing flies', async () => {
    anchors();
    const { rerender } = render(<HuntLifeFlight seq={1} amount={null} calm />);
    rerender(<HuntLifeFlight seq={2} amount={7} calm />);
    await act(() => new Promise((r) => setTimeout(r, 5)));
    expect(document.querySelector('[data-testid="hunt-life-flight"]')).toBeNull();
  });

  it('Given no payout on screen, Then nothing flies', async () => {
    const { rerender } = render(<HuntLifeFlight seq={1} amount={null} calm={false} />);
    rerender(<HuntLifeFlight seq={2} amount={7} calm={false} />);
    await act(() => new Promise((r) => setTimeout(r, 5)));
    expect(document.querySelector('[data-testid="hunt-life-flight"]')).toBeNull();
  });
});
