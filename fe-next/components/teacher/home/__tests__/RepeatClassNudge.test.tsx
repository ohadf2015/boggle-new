import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const { fetchMock, trackShown, trackClicked } = vi.hoisted(() => ({ fetchMock: vi.fn(), trackShown: vi.fn(), trackClicked: vi.fn() }));

vi.mock('@/lib/supabase', () => ({ supabase: { from: vi.fn() } }));
vi.mock('@/lib/education/repeatClass', async () => {
  const actual = await vi.importActual<typeof import('@/lib/education/repeatClass')>('@/lib/education/repeatClass');
  return { ...actual, fetchRepeatRounds: fetchMock };
});
vi.mock('@/lib/education/repeatClassTelemetry', () => ({ trackRepeatClassNudgeShown: trackShown, trackRepeatClassNudgeClicked: trackClicked }));

import { RepeatClassNudge } from '../RepeatClassNudge';

const t = (key: string, params?: Record<string, string | number>) => (params ? `${key}:${JSON.stringify(params)}` : key);
const NOW = Date.parse('2026-12-11T10:00:00Z');
const WEEK = 7 * 24 * 3_600_000;
const CLASSES = [{ id: 'c1', name: '9c GR' }, { id: 'c2', name: '10abc' }];
const round = (classroom_id: string, at: number, game_mode = 'vocab-quiz') => ({ classroom_id, teacher_id: 't1', started_at: new Date(at).toISOString(), player_count: 12, game_mode });

describe('RepeatClassNudge', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    trackShown.mockReset();
    trackClicked.mockReset();
  });

  it('Given a class played this time last week, When Home opens, Then it offers to start that class in last time\'s mode', async () => {
    fetchMock.mockResolvedValue([round('c1', NOW - WEEK + 30 * 60_000)]);
    render(<RepeatClassNudge classrooms={CLASSES} selectedId="c2" language="en" t={t} nowMs={NOW} />);
    const card = await screen.findByTestId('repeat-class-nudge');
    expect(card).toHaveTextContent('eduShell.home.repeatNudgeTitle');
    expect(card).toHaveTextContent('"count":12');
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/en/education/classroom-game?classroomId=c1&mode=vocab-quiz');
    expect(link).toHaveTextContent('"name":"9c GR"');
    // The shown event fires from a post-render effect; wait for it instead of assuming it flushed with the card.
    await waitFor(() => expect(trackShown).toHaveBeenCalledWith({ classroomId: 'c1', weeksAgo: 1 }));
    fireEvent.click(link);
    expect(trackClicked).toHaveBeenCalledWith({ classroomId: 'c1', weeksAgo: 1 });
  });

  it('Given two classes due, When one is selected, Then the selected one wins', async () => {
    fetchMock.mockResolvedValue([round('c1', NOW - WEEK + 10 * 60_000), round('c2', NOW - WEEK + 60 * 60_000, 'classic')]);
    render(<RepeatClassNudge classrooms={CLASSES} selectedId="c2" language="en" t={t} nowMs={NOW} />);
    expect(await screen.findByRole('link')).toHaveAttribute('href', '/en/education/classroom-game?classroomId=c2&mode=classic');
  });

  it('Given no class due around now, When Home opens, Then nothing renders', async () => {
    fetchMock.mockResolvedValue([round('c1', NOW - WEEK + 5 * 3_600_000)]);
    const { container } = render(<RepeatClassNudge classrooms={CLASSES} selectedId="c1" language="en" t={t} nowMs={NOW} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
    expect(trackShown).not.toHaveBeenCalled();
  });

  it('Given the read fails, When Home opens, Then nothing renders', async () => {
    fetchMock.mockRejectedValue(new Error('rls'));
    const { container } = render(<RepeatClassNudge classrooms={CLASSES} selectedId="c1" language="en" t={t} nowMs={NOW} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });
});
