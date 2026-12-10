// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react';

const captureMock = vi.fn();
vi.mock('@/lib/analytics/lazyPosthog', () => ({
  default: { capture: (...a: unknown[]) => captureMock(...a), captureBeacon: (...a: unknown[]) => captureMock(...a) },
}));

import { installAbandonOnPagehide, markGameActive, setAbandonPersistSink, __resetAbandonStateForTests } from '@/utils/abandonOnPagehide';
import { useBlastAbandonProgress } from '../useBlastAbandonProgress';

describe('useBlastAbandonProgress', () => {
  const sink = vi.fn();
  let uninstall: () => void;
  beforeEach(() => {
    sink.mockClear();
    __resetAbandonStateForTests();
    setAbandonPersistSink(sink);
    uninstall = installAbandonOnPagehide();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });
  afterEach(() => { uninstall(); setAbandonPersistSink(null); vi.useRealTimers(); });

  it('Given 4 words in earlier waves and 2 in this one, When the player closes the tab, Then the abandon reports 6 words and the run score', () => {
    markGameActive('blast', {});
    renderHook(() => useBlastAbandonProgress({ enabled: true, wordsBeforeWave: 4, waveWords: 2, score: 310 }));
    vi.setSystemTime(new Date('2026-01-01T00:01:00Z'));
    window.dispatchEvent(new Event('pagehide'));
    expect(sink.mock.calls[0][1]).toMatchObject({ mode: 'blast', words_found: 6, score: 310 });
  });

  it('leaves the count alone when another owner reports words (live MP)', () => {
    markGameActive('blast', { words_found: 3 });
    renderHook(() => useBlastAbandonProgress({ enabled: false, wordsBeforeWave: 0, waveWords: 9, score: 0 }));
    vi.setSystemTime(new Date('2026-01-01T00:01:00Z'));
    window.dispatchEvent(new Event('pagehide'));
    expect(sink.mock.calls[0][1]).toMatchObject({ words_found: 3 });
  });
});
