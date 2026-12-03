import React from 'react';
import { describe, it, expect } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { HuntWordStage } from '../HuntWordStage';
import { createLiveWord } from '../liveWord';

const t = (key: string, params?: unknown) => {
  const p = (typeof params === 'object' && params) as Record<string, unknown> | false;
  return p ? `${key}:${JSON.stringify(p)}` : key;
};

function stage(props: Partial<React.ComponentProps<typeof HuntWordStage>>) {
  return render(
    <HuntWordStage phase="idle" word="" verdict={null} points={null} message="" calm={false} t={t} {...props} />,
  );
}

describe('HuntWordStage', () => {
  it('invites a swipe when idle and keeps the live word empty', () => {
    stage({});
    expect(screen.getByTestId('hunt-live-word').textContent).toBe('');
    expect(screen.getByText('wordHunt.survival.stage.prompt')).toBeTruthy();
  });

  it('Given a starter hint, When idle, Then it replaces the swipe invite', () => {
    stage({ prompt: 'Try tracing HEAR' });
    expect(screen.getByTestId('hunt-stage-prompt').textContent).toBe('Try tracing HEAR');
    expect(screen.queryByText('wordHunt.survival.stage.prompt')).toBeNull();
  });

  it('spells the live word letter by letter while dragging', () => {
    stage({ phase: 'live', word: 'CAT' });
    const word = screen.getByTestId('hunt-live-word');
    expect(word.textContent).toBe('CAT');
    expect(word.querySelectorAll('[data-letter]')).toHaveLength(3);
    expect(screen.queryByText('wordHunt.survival.stage.prompt')).toBeNull();
  });

  it('previews the long-word bonus once the word is long enough', () => {
    stage({ phase: 'live', word: 'PLANET' });
    expect(screen.getByText('wordHunt.survival.stage.longWord:{"bonus":5}')).toBeTruthy();
  });

  it('pays out the points and a length-based cheer on a good word', () => {
    stage({ phase: 'verdict', verdict: 'good', word: 'PLANE', points: 14 });
    expect(screen.getByTestId('hunt-stage').dataset.verdict).toBe('good');
    expect(screen.getByTestId('hunt-stage-points').textContent).toContain('+14');
    expect(screen.getByText('wordHunt.survival.stage.praiseMid')).toBeTruthy();
  });

  it('Given a lucky word, When it lands, Then a lucky sticker names the bonus', () => {
    stage({ phase: 'verdict', verdict: 'good', word: 'MAT', points: 13, lucky: true });
    expect(screen.getByTestId('hunt-stage').dataset.lucky).toBe('true');
    expect(screen.getByText(/wordHunt.survival.stage.lucky/)).toBeTruthy();
  });

  it('Given a third quick word, When it lands, Then the cheer calls out the combo', () => {
    stage({ phase: 'verdict', verdict: 'good', word: 'MAT', points: 9, combo: 3 });
    expect(screen.getByText('wordHunt.survival.stage.combo:{"count":3}')).toBeTruthy();
  });

  it('Given a good word, Then a burst plays on every device unless motion is calmed', () => {
    const { unmount } = stage({ phase: 'verdict', verdict: 'good', word: 'MAT', points: 5 });
    expect(screen.getByTestId('hunt-stage-burst')).toBeTruthy();
    unmount();
    stage({ phase: 'verdict', verdict: 'good', word: 'MAT', points: 5, calm: true });
    expect(screen.queryByTestId('hunt-stage-burst')).toBeNull();
  });

  it('names the reason on a rejected word', () => {
    stage({ phase: 'verdict', verdict: 'bad', word: 'SFRK', message: 'Not a word -4' });
    expect(screen.getByTestId('hunt-stage').dataset.verdict).toBe('bad');
    expect(screen.getByText('Not a word -4')).toBeTruthy();
    expect(screen.getByTestId('hunt-live-word').textContent).toBe('SFRK');
  });

  it('keeps the long-word sticker and letter count up while the check is pending', () => {
    stage({ phase: 'pending', word: 'PLANET' });
    expect(screen.getByText('wordHunt.survival.stage.longWord:{"bonus":5}')).toBeTruthy();
    expect(screen.getByTestId('hunt-stage-count').textContent).toBe('6');
  });

  it('pays the reward on its own strip below the word so it never covers a letter', () => {
    stage({ phase: 'verdict', verdict: 'good', word: 'PLANE', points: 14 });
    const reward = screen.getByTestId('hunt-stage-reward');
    const pill = screen.getByTestId('hunt-live-word').parentElement as HTMLElement;
    expect(pill.contains(reward)).toBe(false);
    expect(reward.contains(screen.getByTestId('hunt-stage-points'))).toBe(true);
  });

  it('Given a live word store, When a drag adds letters, Then the pill follows the store, not the stage word', () => {
    const live = createLiveWord();
    live.set('C');
    stage({ phase: 'live', word: 'C', live });
    act(() => live.set('CAT'));
    expect(screen.getByTestId('hunt-live-word').textContent).toBe('CAT');
  });

  it('Given the hidden word is found, Then the stage marks it as the target and shows its points', () => {
    stage({ phase: 'verdict', verdict: 'target', word: 'PLANE', points: 14 });
    expect(screen.getByTestId('hunt-stage').dataset.verdict).toBe('target');
    expect(screen.getByTestId('hunt-stage-points').textContent).toContain('+14');
  });

  it('keeps the released word up while the check is pending', () => {
    stage({ phase: 'pending', word: 'PLANE' });
    expect(screen.getByTestId('hunt-stage').dataset.phase).toBe('pending');
    expect(screen.getByTestId('hunt-live-word').textContent).toBe('PLANE');
  });

  it('Given the hidden word itself, Then the stage gives it no ordinary praise sticker or burst: the solve has its own moment', () => {
    stage({ phase: 'verdict', word: 'PLATE', verdict: 'target', points: 5 });
    expect(screen.queryByText('wordHunt.survival.stage.praiseMid')).toBeNull();
    expect(screen.queryByTestId('hunt-stage-burst')).toBeNull();
  });
});

describe('HuntWordStage combo escalation', () => {
  const good = (combo: number) => stage({ phase: 'verdict', word: 'CAT', verdict: 'good', points: 7, combo });

  it('Given a first word, Then the celebration has no combo tier', () => {
    good(1);
    expect(screen.getByTestId('hunt-stage').dataset.combo).toBeUndefined();
  });

  it.each([[2, '1'], [3, '2'], [4, '2'], [5, '3'], [9, '3']])('Given a combo of %i, Then the celebration steps up to tier %s', (combo, tier) => {
    good(combo);
    expect(screen.getByTestId('hunt-stage').dataset.combo).toBe(tier);
  });

  it('Given a rejected word, Then no combo tier shows', () => {
    stage({ phase: 'verdict', word: 'XQZ', verdict: 'bad', points: null, combo: 4, message: 'nope' });
    expect(screen.getByTestId('hunt-stage').dataset.combo).toBeUndefined();
  });
});
