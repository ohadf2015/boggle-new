// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render } from '@testing-library/react';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

import HomeWebMcpTools from '../HomeWebMcpTools';

afterEach(() => {
  delete (navigator as { modelContext?: unknown }).modelContext;
});

describe('HomeWebMcpTools', () => {
  it('renders nothing and does nothing without WebMCP', () => {
    const { container } = render(<HomeWebMcpTools locale="en" />);
    expect(container.innerHTML).toBe('');
  });

  it('registers tools that navigate with the router, and removes them on unmount', async () => {
    const registered: Array<{ name: string; execute: (i: Record<string, unknown>) => Promise<unknown> }> = [];
    const unregisterTool = vi.fn();
    (navigator as { modelContext?: unknown }).modelContext = {
      registerTool: (tool: (typeof registered)[number]) => { registered.push(tool); },
      unregisterTool,
    };
    const { unmount } = render(<HomeWebMcpTools locale="sv" />);
    expect(registered.map((t) => t.name)).toContain('open_daily_challenge');
    await registered.find((t) => t.name === 'open_daily_challenge')!.execute({});
    expect(push).toHaveBeenCalledWith('/sv/daily');
    unmount();
    expect(unregisterTool).toHaveBeenCalledTimes(3);
  });
});
