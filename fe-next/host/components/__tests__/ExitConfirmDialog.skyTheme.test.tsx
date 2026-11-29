// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ExitConfirmDialog } from '../HostDialogs';

const t = (key: string) => key;

// The classroom exit dialog follows the classroom skin through the edu tokens (cream surface and dark ink
// under sky, navy surface and cream ink on the dark app). A fixed dark surface with cream copy is
// cream-on-cream wherever the shared dialog turns cream, and a fixed cream one would break the dark skin.
describe('ExitConfirmDialog — classroom follows the skin', () => {
  afterEach(cleanup);

  it.each(['game', 'lobby'] as const)('Given the %s phase, Then surface, ink and border come from the edu tokens', (phase) => {
    render(<ExitConfirmDialog open onOpenChange={() => {}} onConfirm={() => {}} t={t} classroom phase={phase} />);
    const cls = screen.getByTestId('classroom-exit-confirm').className;
    expect(cls).toContain('bg-edu-surface');
    expect(cls).toContain('text-edu-ink');
    expect(cls).toContain('border-edu-line');
    expect(cls).not.toMatch(/(^|\s)(edu-sky:)?bg-neo-navy/);
    expect(cls).not.toContain('text-neo-cream');
  });

  it('Given the game phase, Then the keep-playing button text uses the ink token, not fixed cream', () => {
    render(<ExitConfirmDialog open onOpenChange={() => {}} onConfirm={() => {}} t={t} classroom />);
    expect(screen.getByText('eduLive.exit.stay').className).toContain('text-edu-ink');
    expect(screen.getByText('eduLive.exit.stay').className).not.toContain('text-neo-cream');
  });
});
