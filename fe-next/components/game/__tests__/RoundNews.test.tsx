import { render, screen, within } from '@testing-library/react';
import { Zap } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RoundEventStrip, RoundNews, RoundNewsSlot } from '../RoundNews';

vi.mock('@/contexts/AccessibilityContext', () => ({ useShouldReduceMotion: () => false }));

const strip = <RoundEventStrip tone="lightning" icon={Zap} title="Lightning" effect="Charged tiles score more" />;

/** jsdom has no layout, so say which slots a player would see. */
const showOnly = (shape: string) =>
  vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
    return (this.getAttribute('data-round-news-slot') === shape ? [{}] : []) as unknown as DOMRectList;
  });

describe('RoundNews', () => {
  afterEach(() => vi.restoreAllMocks());

  it('lands in the slot on screen, never on the board', () => {
    showOnly('card');
    render(
      <>
        <div data-testid="hud"><RoundNewsSlot shape="row" /></div>
        <div data-testid="board">letters</div>
        <div data-testid="rail"><RoundNewsSlot shape="card" /></div>
        {strip}
      </>,
    );
    expect(within(screen.getByTestId('rail')).getByRole('alert')).toHaveTextContent('Charged tiles score more');
    expect(within(screen.getByTestId('board')).queryByRole('alert')).toBeNull();
    expect(within(screen.getByTestId('hud')).queryByRole('alert')).toBeNull();
  });

  it('with no slot on the page sits at the very top and lets taps through', () => {
    render(<RoundNews>{(shape) => <p>{shape}</p>}</RoundNews>);
    const lane = screen.getByText('row').parentElement!;
    expect(lane.className).toContain('top-0');
    expect(lane.className).toContain('pointer-events-none');
  });
});
