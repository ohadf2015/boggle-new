/**
 * EarthquakeWarning — effect description line test
 */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EarthquakeWarning } from '../EarthquakeWarning';

// Mock contexts
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string) => {
      if (key === 'earthquake.warning') return 'EARTHQUAKE';
      if (key === 'earthquake.effect') return 'The whole board is replaced — score fast for 2× points';
      return key;
    },
  }),
}));

vi.mock('@/contexts/AccessibilityContext', () => ({
  useSuppressTimerUrgency: () => false,
  useDisableEarthquakeEffects: () => false,
  useShouldReduceMotion: () => false,
}));

describe('EarthquakeWarning effect line (catalyst unification)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the plain-language effect description', () => {
    render(<EarthquakeWarning isVisible={true} />);
    expect(
      screen.getByText('The whole board is replaced — score fast for 2× points')
    ).toBeInTheDocument();
  });

  it('does not render when isVisible is false', () => {
    const { container } = render(<EarthquakeWarning isVisible={false} />);
    expect(
      container.querySelector('[role="alert"]')
    ).not.toBeInTheDocument();
  });

  it('names the earthquake and says what it does in one strip, not a card over the board', () => {
    render(<EarthquakeWarning isVisible={true} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('EARTHQUAKE');
    expect(alert).toHaveAttribute('data-testid', 'round-event-strip');
  });
});
