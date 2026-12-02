import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, params?: Record<string, string>) => (params ? `${k}:${params.name}` : k),
    dir: 'ltr',
    language: 'en',
  }),
}));

import { JoinReturningStep } from '../JoinReturningStep';

const noop = () => {};

describe('<JoinReturningStep> with a name that stacks combining marks', () => {
  it('Given 50 marks on one letter, When the confirm step shows, Then the heading carries at most 3 and wraps inside its box', () => {
    const zalgo = 'Z' + '̀'.repeat(50) + 'ed';
    render(<JoinReturningStep name={zalgo} leaving={false} leaveFailed={false} onYes={noop} onNotMe={noop} />);
    const heading = screen.getByRole('heading');
    expect(heading.textContent).toBe(`education.student.join.returning.title:Z${'̀'.repeat(3)}ed`);
    expect(heading.className).toMatch(/overflow-wrap:anywhere|break-words/);
    expect(heading.className).toMatch(/overflow-hidden/);
  });

  it('shows an ordinary name unchanged', () => {
    render(<JoinReturningStep name="Dana" leaving={false} leaveFailed={false} onYes={noop} onNotMe={noop} />);
    expect(screen.getByRole('heading').textContent).toBe('education.student.join.returning.title:Dana');
  });
});
