import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';

const h = vi.hoisted(() => ({ memory: { data: undefined as unknown, isError: false } }));
vi.mock('@/hooks/useWordMemory', () => ({ useWordMemory: () => h.memory }));

import { QuestEntryBridge } from '../QuestEntryBridge';

const LESSONS = [{ id: 'A', wordCount: 8 }, { id: 'B', wordCount: 5 }];
const word = (lessonId: string, nextReviewDate: string) => ({ lessonId, word: `${lessonId}${nextReviewDate}`, nextReviewDate });

describe('QuestEntryBridge', () => {
  beforeEach(() => {
    h.memory.data = undefined;
    h.memory.isError = false;
  });

  it('reports nothing until the memory answers', () => {
    const onEntry = vi.fn();
    render(<QuestEntryBridge lessons={LESSONS} onEntry={onEntry} />);
    expect(onEntry).not.toHaveBeenCalledWith(expect.objectContaining({ lessonId: expect.any(String) }));
  });

  it('names the lesson the quest will open and that lesson’s due count', () => {
    h.memory.data = { words: [word('B', '2000-01-01'), word('B', '2000-01-02'), word('A', '2999-01-01')] };
    const onEntry = vi.fn();
    render(<QuestEntryBridge lessons={LESSONS} onEntry={onEntry} />);
    expect(onEntry).toHaveBeenLastCalledWith({ lessonId: 'B', due: 2 });
  });

  it('on a failed read still opens a lesson, with no count', () => {
    h.memory.isError = true;
    const onEntry = vi.fn();
    render(<QuestEntryBridge lessons={LESSONS} onEntry={onEntry} />);
    expect(onEntry).toHaveBeenLastCalledWith({ lessonId: 'A', due: null });
  });
});
