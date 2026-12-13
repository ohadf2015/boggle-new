// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';

const trackGrowthEvent = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => trackGrowthEvent(...a) }));

import { sendFeedbackNote } from '../sendFeedbackNote';

const context = { prompt: 'clarity' as const, surface: 'daily', answer: 'unclear' as const, gameMode: 'connections', role: 'player' as const };

beforeEach(() => {
  trackGrowthEvent.mockClear();
  vi.restoreAllMocks();
});

describe('sendFeedbackNote', () => {
  it('posts the note with its question to /api/feedback and logs only its length', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }));
    const ok = await sendFeedbackNote({ message: '  no idea what the bridge wanted  ', context, locale: 'en', userId: 'u1' });
    expect(ok).toBe(true);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('/api/feedback');
    const body = JSON.parse(String((init as RequestInit).body));
    expect(body).toMatchObject({ message: 'no idea what the bridge wanted', type: 'general', context, locale: 'en', userId: 'u1' });
    expect(trackGrowthEvent).toHaveBeenCalledWith('feedback_note_submitted', expect.objectContaining({ prompt: 'clarity', length: 30 }));
    expect(JSON.stringify(trackGrowthEvent.mock.calls)).not.toContain('bridge wanted');
  });

  it('sends nothing for a near-empty note', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    expect(await sendFeedbackNote({ message: ' a ', context, locale: 'en' })).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('reports a failed send without logging it as sent', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 500 }));
    expect(await sendFeedbackNote({ message: 'too fast', context, locale: 'en' })).toBe(false);
    expect(trackGrowthEvent).not.toHaveBeenCalled();
  });
});
