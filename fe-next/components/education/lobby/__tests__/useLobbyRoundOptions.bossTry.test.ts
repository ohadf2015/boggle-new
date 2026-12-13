// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';

vi.mock('../../boss/useRotatingBoss', () => ({ useRotatingBoss: () => useState('lexiconDragon') }));
vi.mock('../rememberedRoundDefaults', () => ({ readRememberedRoundDefaults: () => null }));

import { useLobbyRoundOptions } from '../useLobbyRoundOptions';

const setup = () => renderHook(() => useLobbyRoundOptions({ lessons: [], selectedClassroomId: 'c1', setSelectedLessonIds: vi.fn() }));

describe('useLobbyRoundOptions boss try', () => {
  it('Given the teacher takes a free try, Then that boss is chosen and the try is armed', () => {
    const { result } = setup();
    expect(result.current.bossTry).toBe(false);
    act(() => result.current.tryBoss('msGrammar'));
    expect(result.current.bossId).toBe('msGrammar');
    expect(result.current.bossTry).toBe(true);
  });

  it('Given a try is armed, When the teacher picks a boss normally, Then the try is dropped', () => {
    const { result } = setup();
    act(() => result.current.tryBoss('msGrammar'));
    act(() => result.current.setBossId('lexiconDragon'));
    expect(result.current.bossId).toBe('lexiconDragon');
    expect(result.current.bossTry).toBe(false);
  });
});
