// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ExitConfirmDialog } from '../HostDialogs';

const t = (key: string) => key;

// The classroom exit dialog is dark on the dark app and cream with dark ink under the sky skin. These files
// are imported by dark pages, so master's classes stay and the sky look is added as `edu-sky:` twins.
describe('ExitConfirmDialog — classroom follows the skin', () => {
  afterEach(cleanup);

  it.each(['game', 'lobby'] as const)('Given the %s phase, Then surface, ink and border come from the edu tokens', (phase) => {
    render(<ExitConfirmDialog open onOpenChange={() => {}} onConfirm={() => {}} t={t} classroom phase={phase} />);
    const cls = screen.getByTestId('classroom-exit-confirm').className;
    // Master's dark classes stay for the dark app; the sky skin gets edu twins.
    expect(cls).toMatch(/(^|\s)bg-neo-navy(\s|$)/);
    expect(cls).toContain('edu-sky:bg-edu-surface');
    expect(cls).toContain('edu-sky:text-edu-ink');
    expect(cls).toContain('edu-sky:border-edu-line');
    expect(cls).not.toContain('edu-sky:bg-neo-navy');
  });

  it('Given the game phase, Then the keep-playing button text has a sky ink twin', () => {
    render(<ExitConfirmDialog open onOpenChange={() => {}} onConfirm={() => {}} t={t} classroom />);
    expect(screen.getByText('eduLive.exit.stay').className).toContain('edu-sky:text-edu-ink');
  });
});
