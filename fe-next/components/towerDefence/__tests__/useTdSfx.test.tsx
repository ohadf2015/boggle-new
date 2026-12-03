import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';

const sfx = { sfxMuted: false, sfxVolume: 1, toggleSfxMute: vi.fn() };
const music = { isMuted: false, isPlaying: false, stopMusic: vi.fn() };
const player = { play: vi.fn(), music: vi.fn(), dispose: vi.fn() };
vi.mock('@/contexts/SoundEffectsContext', () => ({ useSoundEffects: () => sfx }));
vi.mock('@/contexts/MusicContext', () => ({ useMusic: () => music }));
const native = { onBackground: () => {} };
vi.mock('@/hooks/useNativeAppStatePause', () => ({
  useNativeAppStatePause: (h: typeof native) => Object.assign(native, h),
}));
vi.mock('../tdSfxPlayer', () => ({ createTdPlayer: () => player }));

const { useTdSfx } = await import('../useTdSfx');
const wave = { type: 'waveStart', wave: 1, bonus: 0 } as const;

describe('useTdSfx', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sfx.sfxMuted = false;
    music.isPlaying = false;
  });

  it('Given site music is playing when the game mounts, then it is stopped so the two never overlap', () => {
    music.isPlaying = true;
    renderHook(() => useTdSfx());
    expect(music.stopMusic).toHaveBeenCalled();
  });

  it('Given a restart mid-wave, then the bed stops until the next wave starts', () => {
    const { result } = renderHook(() => useTdSfx());
    result.current.onEvents([wave]);
    result.current.reset();
    expect(player.music).toHaveBeenLastCalledWith(false, 1);
    result.current.onEvents([wave]);
    expect(player.music).toHaveBeenLastCalledWith(true, 1);
  });

  it('Given a wave, then it plays the horn and the battle bed until the game ends', () => {
    const { result, unmount } = renderHook(() => useTdSfx());
    result.current.onEvents([wave]);
    expect(player.play).toHaveBeenCalledWith('wave', expect.anything());
    expect(player.music).toHaveBeenLastCalledWith(true, 1);
    result.current.onEvents([{ type: 'won' }]);
    expect(player.music).toHaveBeenLastCalledWith(false, 1);
    unmount();
    expect(player.dispose).toHaveBeenCalled();
  });

  it('Given pause, then the bed stops and comes back on resume', () => {
    const { result } = renderHook(() => useTdSfx());
    result.current.onEvents([wave]);
    result.current.setPaused(true);
    expect(player.music).toHaveBeenLastCalledWith(false, 1);
    result.current.setPaused(false);
    expect(player.music).toHaveBeenLastCalledWith(true, 1);
  });

  it('Given the native app is backgrounded, then the bed stops', () => {
    const { result } = renderHook(() => useTdSfx());
    result.current.onEvents([wave]);
    native.onBackground();
    expect(player.music).toHaveBeenLastCalledWith(false);
  });

  it('Given mute, then nothing plays', () => {
    sfx.sfxMuted = true;
    const { result } = renderHook(() => useTdSfx());
    result.current.onEvents([wave]);
    result.current.play('bossAbility');
    expect(player.play).not.toHaveBeenCalled();
    expect(player.music).not.toHaveBeenCalledWith(true, 1);
  });
});
