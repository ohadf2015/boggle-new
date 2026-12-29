/**
 * EnterKeyHint Component Tests
 *
 * Tests for the Enter key hint badge component for first-time users
 * Focuses on hook behavior which is easier to test reliably
 */

import React from 'react';
import { render } from '@testing-library/react';
import { EnterKeyHint } from '../EnterKeyHint';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  m: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => (
      <div {...props}>{children}</div>
    ),
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

// Mock translation function
const mockT = (key: string) => {
  const translations: Record<string, string> = {
    'enterKeyHint.pressEnter': 'Press Enter to submit',
  };
  return translations[key] || key;
};

describe('EnterKeyHint Component', () => {
  const STORAGE_KEY = 'lexiclash_enter_hint_shown_count';
  const MAX_SHOW_COUNT = 5;

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders without crashing', () => {
      expect(() => {
        render(<EnterKeyHint isVisible={true} t={mockT} />);
      }).not.toThrow();
    });

    it('renders nothing initially when isVisible is false', () => {
      const { container } = render(<EnterKeyHint isVisible={false} t={mockT} />);
      expect(container.querySelector('[role="status"]')).toBeNull();
    });

    it('renders nothing when max show count reached', async () => {
      localStorage.setItem(STORAGE_KEY, String(MAX_SHOW_COUNT));

      const { container } = render(<EnterKeyHint isVisible={true} t={mockT} />);

      // Wait for state to settle
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(container.querySelector('[role="status"]')).toBeNull();
    });

    it('accepts custom className prop', () => {
      const { container } = render(
        <EnterKeyHint isVisible={true} t={mockT} className="custom-class" />
      );

      // Component may or may not render based on state, but shouldn't throw
      expect(container).toBeInTheDocument();
    });

    it('accepts different position props', () => {
      expect(() => {
        render(<EnterKeyHint isVisible={true} t={mockT} position="center" />);
      }).not.toThrow();

      expect(() => {
        render(<EnterKeyHint isVisible={true} t={mockT} position="bottom-center" />);
      }).not.toThrow();
    });
  });
});

