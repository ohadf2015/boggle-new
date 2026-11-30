import { describe, it, expect, vi } from 'vitest';
import { buildHomeWebMcpTools, getModelContext, registerWebMcpTools } from '../webMcpTools';

describe('homepage WebMCP tools', () => {
  it('maps to the homepage actions and navigates in the locale', async () => {
    const navigate = vi.fn();
    const tools = buildHomeWebMcpTools('he', navigate);
    expect(tools.map((t) => t.name)).toEqual(['start_multiplayer_game', 'open_daily_challenge', 'join_game']);
    await tools[0].execute({});
    await tools[1].execute({});
    await tools[2].execute({ code: ' ab12 ' });
    expect(navigate.mock.calls.map((c) => c[0])).toEqual(['/he/multiplayer', '/he/daily', '/he/join/AB12']);
  });

  it('refuses a bad room code without navigating', async () => {
    const navigate = vi.fn();
    const join = buildHomeWebMcpTools('en', navigate)[2];
    const result = await join.execute({ code: '../admin' });
    expect(result.isError).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('prefers navigator.modelContext and falls back to document.modelContext', () => {
    const a = { registerTool: vi.fn() };
    const b = { provideContext: vi.fn() };
    expect(getModelContext({ modelContext: a }, { modelContext: b })).toBe(a);
    expect(getModelContext({}, { modelContext: b })).toBe(b);
    expect(getModelContext({}, {})).toBeNull();
  });

  it('registers each tool and unregisters on cleanup', () => {
    const unregisterTool = vi.fn();
    const mc = { registerTool: vi.fn(() => undefined), unregisterTool };
    const tools = buildHomeWebMcpTools('en', vi.fn());
    const cleanup = registerWebMcpTools(mc, tools);
    expect(mc.registerTool).toHaveBeenCalledTimes(3);
    const signal = (mc.registerTool.mock.calls[0] as unknown[])[1] as { signal: AbortSignal };
    cleanup();
    expect(signal.signal.aborted).toBe(true);
    expect(unregisterTool).toHaveBeenCalledWith('join_game');
  });

  it('falls back to provideContext and clears it on cleanup', () => {
    const mc = { provideContext: vi.fn() };
    const cleanup = registerWebMcpTools(mc, buildHomeWebMcpTools('en', vi.fn()));
    expect(mc.provideContext).toHaveBeenCalledWith({ tools: expect.any(Array) });
    cleanup();
    expect(mc.provideContext).toHaveBeenLastCalledWith({ tools: [] });
  });

  it('is a no-op without WebMCP and never throws from a changed API', () => {
    expect(() => registerWebMcpTools(null, [])()).not.toThrow();
    const broken = { registerTool: () => { throw new Error('shape changed'); } };
    expect(() => registerWebMcpTools(broken, buildHomeWebMcpTools('en', vi.fn()))()).not.toThrow();
  });
});
