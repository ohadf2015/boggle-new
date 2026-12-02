import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

const h = vi.hoisted(() => ({ data: undefined as unknown, isError: false, refetch: vi.fn() }));
vi.mock('@/hooks/useWordMemory', () => ({ useWordMemory: () => ({ data: h.data, isError: h.isError, refetch: h.refetch }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, fallback?: unknown, params?: Record<string, unknown>) => {
      const p = (typeof fallback === 'object' ? fallback : params) as Record<string, unknown> | undefined;
      return p ? `${key}(${Object.values(p).join(',')})` : key;
    },
    language: 'en',
  }),
}));
vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => <a href={href} {...rest}>{children}</a>,
}));

import { WordTreeCard } from '../WordTreeCard';
import { HomeTreeButton } from '../HomeTreeButton';

const word = (w: string, strength: string, due = false) => ({
  lessonId: 'L', word: w, strength, storedStrength: strength === 'seed' ? 'sprout' : strength, due, nextReviewDate: '2026-11-28', lastReviewDate: '2026-11-27',
});
const memory = (words: ReturnType<typeof word>[]) => ({ today: '2026-11-28', dueCount: 0, lessons: [], words });
const KEY = 'lexiclash.wordTree.seen.u1';

describe('WordTreeCard', () => {
  beforeEach(() => {
    localStorage.clear();
    h.data = undefined;
    h.isError = false;
    h.refetch.mockReset();
  });

  it('a failed read says so and retries, instead of loading forever', () => {
    h.isError = true;
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.queryByTestId('word-tree-card-pending')).toBeNull();
    fireEvent.click(screen.getByTestId('word-tree-retry'));
    expect(h.refetch).toHaveBeenCalled();
    expect(screen.getByTestId('word-tree-error').textContent).toContain('wordTree.loadError');
  });

  it('shows the stage, how many words grow, and how many words to the next stage when close', () => {
    h.data = memory(Array.from({ length: 9 }, (_, i) => word(`w${i}`, 'flower'))); // 27 points: 3 to Young tree
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByRole('heading').textContent).toBe('wordTree.title: wordTree.stage.sapling');
    expect(screen.getByText('wordTree.growing(9)')).toBeTruthy();
    expect(screen.getByTestId('word-tree-next').textContent).toBe('wordTree.wordsToNext(3,wordTree.stage.young)');
  });

  it('names the next stage, and counts the words left to grow once fewer than 10 remain', () => {
    h.data = memory([word('a', 'sprout')]);
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByTestId('word-tree-next').textContent).toBe('wordTree.wordsToNext(7,wordTree.stage.sapling)');
    h.data = memory(Array.from({ length: 12 }, (_, i) => word(`w${i}`, 'flower')));
    localStorage.clear();
    render(<WordTreeCard userId="u2" locale="en" />);
    expect(screen.getAllByTestId('word-tree-next')[1].textContent).toBe('wordTree.nextStage(wordTree.stage.leafy)');
  });

  it('grew since last time: "+N" chip, new sprites pop on, and the stage-up shows once', () => {
    localStorage.setItem(KEY, JSON.stringify({ points: 4, stageIndex: 0 }));
    h.data = memory([word('a', 'plant'), word('b', 'plant'), word('c', 'flower'), word('d', 'flower')]); // 10 points, sapling
    const { unmount } = render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByTestId('word-tree-gained').textContent).toBe('wordTree.sinceLast(6)');
    expect(screen.getAllByTestId(/^word-tree-(leaf|flower)$/).filter((el) => el.dataset.fresh === 'true').length).toBeGreaterThan(0);
    expect(screen.getByTestId('tree-stage-up')).toBeTruthy();
    fireEvent.click(screen.getByTestId('tree-stage-up-close'));
    expect(screen.queryByTestId('tree-stage-up')).toBeNull();
    unmount();
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.queryByTestId('tree-stage-up')).toBeNull();
    expect(screen.queryByTestId('word-tree-gained')).toBeNull();
  });

  it('one word left to grow reads in the singular', () => {
    h.data = memory([...Array.from({ length: 7 }, (_, i) => word(`w${i}`, 'flower')), word('x', 'sprout'), word('y', 'sprout'), word('z', 'sprout'), word('q', 'plant'), word('r', 'plant')]); // 28 points: 2 to go
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByTestId('word-tree-next').textContent).toBe('wordTree.wordsToNext(2,wordTree.stage.young)');
    h.data = memory([...Array.from({ length: 9 }, (_, i) => word(`v${i}`, 'flower')), word('s', 'plant')]); // 29: 1 to go
    localStorage.clear();
    render(<WordTreeCard userId="u2" locale="en" />);
    expect(screen.getAllByTestId('word-tree-next')[1].textContent).toBe('wordTree.wordsToNextOne(1,wordTree.stage.young)');
  });

  it('one word and one thirsty word read in the singular', () => {
    h.data = memory([word('a', 'plant', true)]);
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByText('wordTree.growingOne(1)')).toBeTruthy();
    expect(screen.getByText('wordTree.needsWaterOne(1)')).toBeTruthy();
  });

  it('a wilting word is a gentle "needs water", never a loss', () => {
    localStorage.setItem(KEY, JSON.stringify({ points: 9, stageIndex: 1 }));
    h.data = memory([word('a', 'plant', true), word('b', 'flower'), word('c', 'flower')]);
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.queryByTestId('word-tree-gained')).toBeNull();
    expect(screen.getByText('wordTree.needsWaterOne(1)')).toBeTruthy();
    expect(screen.getAllByTestId('word-tree-dry')).toHaveLength(1);
  });
});

describe('Word Garden from the home tree', () => {
  beforeEach(() => localStorage.clear());

  it('opens on tap: due words first marked "needs water", and one button starts the quest', () => {
    h.data = memory([word('owl', 'flower'), word('bat', 'sprout', true)]);
    render(<HomeTreeButton userId="u1" questHref="/en/student/quest?lesson=L" />);
    fireEvent.click(screen.getByTestId('academy-tree'));
    const rows = screen.getAllByTestId('word-garden-row');
    expect(rows.map((r) => r.dataset.due)).toEqual(['true', 'false']);
    expect(rows[0].textContent).toContain('wordTree.needsWater');
    expect(screen.getByTestId('word-garden-quest').getAttribute('href')).toBe('/en/student/quest?lesson=L');
  });

  it('shows a word taught in two lessons as one plant, watered if either copy is due', () => {
    h.data = memory([word('owl', 'flower'), { ...word('Owl', 'sprout', true), lessonId: 'L2' }]);
    render(<HomeTreeButton userId="u1" questHref="/en/student/quest" />);
    fireEvent.click(screen.getByTestId('academy-tree'));
    const rows = screen.getAllByTestId('word-garden-row');
    expect(rows).toHaveLength(1);
    expect(rows[0].dataset.due).toBe('true');
    expect(rows[0].querySelector('[data-testid="quest-stage-flower"]')).toBeTruthy();
  });

  it('a failed read on home shows a retry, not nothing', () => {
    h.data = undefined;
    h.isError = true;
    render(<HomeTreeButton userId="u1" questHref="/en/student/quest" />);
    fireEvent.click(screen.getByTestId('academy-tree-retry'));
    expect(h.refetch).toHaveBeenCalled();
    h.isError = false;
  });

  it('holds its round slot until the memory answers, so the hub row does not grow on arrival', () => {
    h.data = undefined;
    render(<HomeTreeButton userId="u1" questHref="/en/student/quest" className="w-12" />);
    expect(screen.queryByTestId('academy-tree')).toBeNull();
    const slot = screen.getByTestId('academy-tree-pending');
    expect(slot).toHaveAttribute('aria-hidden', 'true');
    expect(slot.className).toMatch(/aspect-square/);
    expect(slot.className).toMatch(/w-12/);
  });
});

describe('the stage-up celebrates once across surfaces', () => {
  beforeEach(() => localStorage.clear());

  it('quest end crosses a stage, then the home tree on the same device does not celebrate it again', async () => {
    const { QuestTreeGrowth } = await import('../QuestTreeGrowth');
    const { wordTree } = await import('@/lib/education/wordTree/wordTree');
    const flowers = (n: number) => Array.from({ length: n }, (_, i) => word(`w${i}`, 'flower'));
    const quest = render(<QuestTreeGrowth userId="u1" before={wordTree(flowers(9) as never)} after={wordTree(flowers(12) as never)} />);
    expect(screen.getByTestId('tree-stage-up')).toBeTruthy();
    fireEvent.click(screen.getByTestId('tree-stage-up-close'));
    quest.unmount();
    h.data = memory(flowers(12));
    render(<HomeTreeButton userId="u1" questHref="/en/student/quest" />);
    expect(screen.getByTestId('academy-tree')).toBeTruthy();
    expect(screen.queryByTestId('tree-stage-up')).toBeNull();
  });
});
