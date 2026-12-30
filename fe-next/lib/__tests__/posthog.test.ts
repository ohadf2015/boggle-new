/**
 * lib/posthog.ts — server key resolution (brain P0 38ac1a51): fall back across
 * the env names prod has actually carried, and go LOUD when none is set —
 * a silent null is what made the Teacher Pro return step invisible.
 */
import { gunzipSync } from 'node:zlib';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { getPostHogServer, _resetPostHogServer } from '../posthog';

const KEYS = ['NEXT_PUBLIC_POSTHOG_KEY', 'POSTHOG_PROJECT_KEY', 'POSTHOG_API_KEY'] as const;

describe('getPostHogServer key resolution', () => {
  const saved: Record<string, string | undefined> = {};
  beforeEach(() => {
    for (const k of KEYS) {
      saved[k] = process.env[k];
      delete process.env[k];
    }
    _resetPostHogServer();
  });
  afterEach(() => {
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
    _resetPostHogServer();
  });

  it('returns null and logs a loud error ONCE when no key is configured', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(getPostHogServer()).toBeNull();
      expect(getPostHogServer()).toBeNull();
      expect(errorSpy).toHaveBeenCalledTimes(1);
      expect(String(errorSpy.mock.calls[0][0])).toContain('NEXT_PUBLIC_POSTHOG_KEY');
      expect(String(errorSpy.mock.calls[0][0])).toContain('POSTHOG_API_KEY');
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('uses NEXT_PUBLIC_POSTHOG_KEY when present', () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_primary';
    expect(getPostHogServer()).not.toBeNull();
  });

  it('falls back to POSTHOG_API_KEY when the public name is absent (prod carried it under this name)', () => {
    process.env.POSTHOG_API_KEY = 'phc_fallback';
    expect(getPostHogServer()).not.toBeNull();
  });

  it('falls back to POSTHOG_PROJECT_KEY when neither canonical name is set', () => {
    process.env.POSTHOG_PROJECT_KEY = 'phc_project';
    expect(getPostHogServer()).not.toBeNull();
  });

  it('is a singleton per process', () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_primary';
    expect(getPostHogServer()).toBe(getPostHogServer());
  });

  it('sends no room or class code, on events and on errors', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_primary';
    // Error reports quote nearby source lines, so the value is built, not written out.
    const code = ['SEC', 'RET'].join('');
    const bodies: string[] = [];
    const client = getPostHogServer()!;
    vi.spyOn(client, 'fetch').mockImplementation(async (_url, options) => {
      const body = options.body as string | Blob;
      const bytes = Buffer.from(await new Response(body).arrayBuffer());
      bodies.push((bytes[0] === 0x1f ? gunzipSync(bytes) : bytes).toString());
      return { status: 200, text: async () => '{}', json: async () => ({}) } as never;
    });
    client.capture({ distinctId: 'u1', event: 'mp_player_dropped', properties: { gameCode: code, reason: 'timeout' } });
    client.captureException(new Error('boom'), { distinctId: 'u1', properties: { 'socket.game_code': code, 'socket.event': 'join' } });
    await vi.waitFor(() => expect(bodies.join()).toContain('boom'));
    await client.flush();
    const sent = bodies.join();
    expect(sent).toContain('"reason":"timeout"');
    expect(sent).toContain('"socket.event":"join"');
    expect(sent).not.toContain(code);
  });
});
