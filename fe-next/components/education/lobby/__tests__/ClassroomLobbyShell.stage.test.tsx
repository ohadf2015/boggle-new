import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));

import { ClassroomLobbyShell } from '../ClassroomLobbyShell';

describe('ClassroomLobbyShell — the launch stage', () => {
  it('paints a solid navy stage with no art layer behind the lobby text', () => {
    render(<ClassroomLobbyShell pinned={<div />} aside={<div />}>body</ClassroomLobbyShell>);
    const shell = screen.getByTestId('classroom-lobby-shell');
    expect(shell.className).toContain('bg-edu-page');
    expect([...shell.querySelectorAll('img')].filter((img) => !img.closest('[data-testid="lobby-mascot"]'))).toEqual([]);
    expect(screen.queryByTestId('lobby-arena-art')).toBeNull();
  });

  it('waves the mascot beside the class row on wide screens only, as silent decoration that takes no height', () => {
    render(<ClassroomLobbyShell pinned={<div />}>body</ClassroomLobbyShell>);
    const mascot = screen.getByTestId('lobby-mascot');
    expect(mascot).toHaveAttribute('aria-hidden', 'true');
    expect(mascot.querySelector('img')).toHaveAttribute('alt', '');
    expect(mascot.className).toMatch(/(^|\s)absolute(\s|$)/);
    expect(mascot.className).toMatch(/(^|\s)hidden(\s|$)/);
    expect(mascot.className).toContain('@4xl/lobby:block');
    expect(mascot.className).toContain('pointer-events-none');
  });

  it('leaves the mascot out when the first row below is a full-width strip it would cover', () => {
    render(<ClassroomLobbyShell pinned={<div />} mascot={false}>body</ClassroomLobbyShell>);
    expect(screen.queryByTestId('lobby-mascot')).toBeNull();
  });

  it('keeps the subtitle a plain line of text, not a pill', () => {
    render(<ClassroomLobbyShell pinned={<div />}>body</ClassroomLobbyShell>);
    const sub = screen.getByTestId('lobby-stage-subtitle');
    expect(sub.className).not.toMatch(/rounded-full|(^|\s)bg-/);
  });

  it('titles the screen in words, never a raw key', () => {
    render(<ClassroomLobbyShell pinned={<div />}>body</ClassroomLobbyShell>);
    const title = screen.getByTestId('lobby-stage-title');
    expect(title.textContent).not.toMatch(/academy\./);
    expect(title.textContent?.length).toBeGreaterThan(3);
  });

  it('sizes its columns from its own width, so a preview frame or the TV zoom lays out like the page', () => {
    render(<ClassroomLobbyShell pinned={<div />} aside={<div />}>body</ClassroomLobbyShell>);
    expect(screen.getByTestId('classroom-lobby-shell').className).toContain('@container/lobby');
    expect(screen.getByTestId('lobby-columns').className).not.toMatch(/(^|\s)lg:/);
  });

  it('still locks the shell and scrolls exactly one region', () => {
    render(<ClassroomLobbyShell pinned={<div />}>body</ClassroomLobbyShell>);
    expect(screen.getByTestId('classroom-lobby-shell').className).toContain('overflow-hidden');
    expect(screen.getByTestId('lobby-scroll').className).toContain('overflow-y-auto');
  });

  it('Given the fold is closed, Then the ready panel takes the height; once anything in the scroller expands, the scroller takes it instead', () => {
    render(<ClassroomLobbyShell pinned={<div />} aside={<div />}>body</ClassroomLobbyShell>);
    expect(screen.getByTestId('classroom-lobby-shell').className).toContain('group/lobby');
    expect(screen.getByTestId('lobby-aside').className).toContain('flex-1');
    expect(screen.getByTestId('lobby-aside').className).toContain('group-has-[[data-lobby-expanded]]/lobby:flex-none');
    expect(screen.getByTestId('lobby-scroll').className).toContain('group-has-[[data-lobby-expanded]]/lobby:flex-1');
  });

  it('Given a phone or a portrait tablet, When setup and panel do not both fit, Then the setup scrolls and the panel with Start keeps its full height', () => {
    render(<ClassroomLobbyShell pinned={<div />} aside={<div />}>body</ClassroomLobbyShell>);
    const aside = screen.getByTestId('lobby-aside').className.split(/\s+/);
    expect(aside).toContain('flex-[1_0_auto]');
    expect(aside).not.toContain('min-h-0');
    expect(aside).not.toContain('flex-1');
    expect(aside).toEqual(expect.arrayContaining(['@4xl/lobby:min-h-0', '@4xl/lobby:flex-1']));
  });

  it('puts the ready panel beside the one scroller, outside it, and never scrolls it', () => {
    render(<ClassroomLobbyShell pinned={<div />} aside={<div data-testid="ready" />}>body</ClassroomLobbyShell>);
    expect(screen.getByTestId('lobby-scroll')).not.toContainElement(screen.getByTestId('ready'));
    expect(screen.getByTestId('lobby-aside').className).not.toContain('hidden');
    expect(screen.getByTestId('lobby-aside').className).not.toContain('overflow-y-auto');
  });
});
