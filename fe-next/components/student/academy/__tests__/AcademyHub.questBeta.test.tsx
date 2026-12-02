import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

const h = vi.hoisted(() => ({
  isAdmin: false,
  live: { activeGame: null, socket: {} },
  bridge: vi.fn(),
  viewProps: { current: null as null | { data: { quest?: unknown } } },
  academyData: {
    reviewLessonId: null,
    reviewWords: [],
    lessons: [{ lessonId: 'L1', lesson: { words: [{ word: 'orbit' }] } }],
  },
}));

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ isAdmin: h.isAdmin }) }));
vi.mock('../AcademyHubView', () => ({
  AcademyHubView: (p: { data: { quest?: unknown } }) => { h.viewProps.current = p; return null; },
}));
vi.mock('@/hooks/useActiveClassroomGame', () => ({ useActiveClassroomGame: () => h.live }));
vi.mock('@/components/student/useClassroomGameJoin', () => ({ useClassroomGameJoin: () => ({ join: vi.fn(), isJoining: false, joinError: null }) }));
vi.mock('@/hooks/useClassroomRewardListener', () => ({ useClassroomRewardListener: () => ({ reward: null, clearReward: vi.fn() }) }));
vi.mock('../useAcademyData', () => ({ useAcademyData: () => h.academyData }));
vi.mock('../ReviewCountBridge', () => ({ ReviewCountBridge: () => null }));
vi.mock('../QuestEntryBridge', () => ({ QuestEntryBridge: () => { h.bridge(); return null; } }));

import { AcademyHub } from '../AcademyHub';

const props = { userId: 'u1', studentName: 'Noa', classroomId: 'c1', profileXp: 0, isGuest: false, onSignOut: () => {} };

describe('AcademyHub — the quest is an admin-only beta', () => {
  it('a student who is not an admin gets no quest and no quest read', () => {
    h.isAdmin = false;
    h.bridge.mockClear();
    render(<AcademyHub {...props} />);
    expect(h.viewProps.current?.data.quest).toBeNull();
    expect(h.bridge).not.toHaveBeenCalled();
  });

  it('an admin gets the quest entry', () => {
    h.isAdmin = true;
    h.bridge.mockClear();
    render(<AcademyHub {...props} />);
    expect(h.viewProps.current?.data.quest).not.toBeNull();
    expect(h.bridge).toHaveBeenCalled();
  });
});
