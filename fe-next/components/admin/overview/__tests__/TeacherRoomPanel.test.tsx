import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({ json: vi.fn() }));
vi.mock('@/lib/admin/adminJsonCache', () => ({ cachedAdminJson: h.json, clearAdminJsonCache: vi.fn() }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (_k: string, f: string) => f, language: 'en' }) }));

import { TeacherRoomPanel } from '../TeacherRoomPanel';

describe('TeacherRoomPanel', () => {
  beforeEach(() => {
    h.json.mockReset();
  });

  it('shows use counts and the review queue', async () => {
    h.json.mockResolvedValue({
      stats: { posts: 3, post_authors: 2, comments: 5, helpful: 7, saves: 2, builds: 1, offered_for_blog: 1, featured: 0, active_teachers: 4, hidden: 0, reported_open: 1 },
      queue: [{ kind: 'post', id: 'p1', title: 'T', body: 'B', authorName: 'A', hidden: false, hiddenReason: null, reasons: ['spam'], offered: true, featured: false }],
    });
    render(<TeacherRoomPanel authToken="t" />);
    expect((await screen.findByTestId('room-active')).textContent).toContain('4');
    expect(screen.getByTestId('room-queue-p1').textContent).toContain('spam');
    expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Feature on the blog' })).toBeInTheDocument();
  });

  it('shows a retry, not zeros, when the lookup fails', async () => {
    h.json.mockRejectedValue(new Error('x'));
    render(<TeacherRoomPanel authToken="t" />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByTestId('room-posts')).toBeNull();
  });
});
