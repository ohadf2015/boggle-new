// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ExitConfirmDialog } from '../HostDialogs';

const t = (key: string) => key;

// The shared AlertDialogContent adds `edu-sky:bg-edu-surface edu-sky:text-edu-ink` (cream) under the
// classroom sky skin. The classroom exit dialog paints its copy neo-cream, so without an
// `edu-sky:` override of its own the title and body are cream on cream and read as blank.
describe('ExitConfirmDialog — classroom under the sky skin', () => {
  afterEach(cleanup);

  it.each(['game', 'lobby'] as const)('Given the %s phase, Then the dark surface wins over the sky skin', (phase) => {
    render(<ExitConfirmDialog open onOpenChange={() => {}} onConfirm={() => {}} t={t} classroom phase={phase} />);
    const cls = screen.getByTestId('classroom-exit-confirm').className;
    expect(cls).toContain('edu-sky:bg-neo-navy');
    expect(cls).toContain('edu-sky:text-neo-cream');
    expect(cls).toContain('edu-sky:border-neo-cream');
    expect(cls).not.toContain('edu-sky:bg-edu-surface');
  });
});
