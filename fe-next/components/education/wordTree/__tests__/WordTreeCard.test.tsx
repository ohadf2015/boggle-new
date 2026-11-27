import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

const h = vi.hoisted(() => ({ data: undefined as unknown }));
vi.mock('@/hooks/useWordMemory', () => ({ useWordMemory: () => ({ data: h.data }) }));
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
  });

  it('waits for the word memory instead of showing a bare seed', () => {
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByTestId('word-tree-card-pending')).toBeTruthy();
  });

  it('shows the stage, how many words grow, and how many words to the next stage when close', () => {
    h.data = memory(Array.from({ length: 9 }, (_, i) => word(`w${i}`, 'flower'))); // 27 points: 3 to Young tree
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByRole('heading').textContent).toBe('wordTree.title: wordTree.stage.sapling');
    expect(screen.getByText('wordTree.growing(9)')).toBeTruthy();
    expect(screen.getByTestId('word-tree-next').textContent).toBe('wordTree.toNext(3,wordTree.stage.young)');
  });

  it('far from the next stage it only names it', () => {
    h.data = memory([word('a', 'sprout')]);
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.getByTestId('word-tree-next').textContent).toBe('wordTree.toNext(7,wordTree.stage.sapling)');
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

  it('a wilting word is a gentle "needs water", never a loss', () => {
    localStorage.setItem(KEY, JSON.stringify({ points: 9, stageIndex: 1 }));
    h.data = memory([word('a', 'plant', true), word('b', 'flower'), word('c', 'flower')]);
    render(<WordTreeCard userId="u1" locale="en" />);
    expect(screen.queryByTestId('word-tree-gained')).toBeNull();
    expect(screen.getByText('wordTree.needsWaterCount(1)')).toBeTruthy();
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

  it('shows nothing until the memory answers', () => {
    h.data = undefined;
    render(<HomeTreeButton userId="u1" questHref="/en/student/quest" />);
    expect(screen.queryByTestId('academy-tree')).toBeNull();
  });
});
