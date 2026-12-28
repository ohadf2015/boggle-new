import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderHook, cleanup } from '@testing-library/react';
import { useRoundToastLane, useRoundFrameToastLane, ROUND_TOAST_LANE_CLASS, ROUND_FRAME_LANE_CLASS } from '../useRoundToastLane';

const css = readFileSync(resolve(__dirname, '../round.module.css'), 'utf8');
const html = () => document.documentElement;

describe('useRoundToastLane — global toasts never sit over the round HUD', () => {
  afterEach(() => cleanup());

  it('Given a round view mounts, Then the page carries the round toast-lane class; unmount removes it', () => {
    expect(html().classList.contains(ROUND_TOAST_LANE_CLASS)).toBe(false);
    const { unmount } = renderHook(() => useRoundToastLane());
    expect(html().classList.contains(ROUND_TOAST_LANE_CLASS)).toBe(true);
    unmount();
    expect(html().classList.contains(ROUND_TOAST_LANE_CLASS)).toBe(false);
  });

  it('Given two round surfaces mounted (host view + a remount), When one unmounts, Then the lane stays until the last one leaves', () => {
    const a = renderHook(() => useRoundToastLane());
    const b = renderHook(() => useRoundToastLane());
    a.unmount();
    expect(html().classList.contains(ROUND_TOAST_LANE_CLASS)).toBe(true);
    b.unmount();
    expect(html().classList.contains(ROUND_TOAST_LANE_CLASS)).toBe(false);
  });

  it('the lane hides the shared achievement capsule during the round (results list the unlock; the shared toaster is untouched)', () => {
    expect(css).toMatch(
      new RegExp(`\\.${ROUND_TOAST_LANE_CLASS}\\s+:global\\(\\[data-testid='achievement-inline-toast'\\]\\)\\s*\\{[^}]*display:\\s*none`),
    );
  });

  it('Given the round FRAME (classic / word-hunt / blast) mounts, Then the react-hot-toast lane class is set, ref-counted, and only by the frame', () => {
    const view = renderHook(() => useRoundToastLane());
    expect(html().classList.contains(ROUND_FRAME_LANE_CLASS)).toBe(false);
    const a = renderHook(() => useRoundFrameToastLane());
    const b = renderHook(() => useRoundFrameToastLane());
    expect(html().classList.contains(ROUND_FRAME_LANE_CLASS)).toBe(true);
    a.unmount();
    expect(html().classList.contains(ROUND_FRAME_LANE_CLASS)).toBe(true);
    b.unmount();
    expect(html().classList.contains(ROUND_FRAME_LANE_CLASS)).toBe(false);
    view.unmount();
  });

  it('the frame lane moves react-hot-toast off the HUD row (by transform at every size) — tuned for the frame only, so other modes keep their placement', () => {
    expect(css).not.toMatch(new RegExp(`\\.${ROUND_TOAST_LANE_CLASS}\\s+:global\\(\\[data-rht-toaster\\]\\)`));
    const rules = css.match(new RegExp(`\\.${ROUND_FRAME_LANE_CLASS}\\s+:global\\(\\[data-rht-toaster\\]\\)\\s*\\{[^}]*\\}`, 'g')) ?? [];
    // phone rule + desktop rule
    expect(rules.length).toBeGreaterThanOrEqual(2);
    // phone: offset by transform, so a toast already on screen when the frame mounts doesn't count as a layout shift
    expect(rules[0]).toMatch(/transform:\s*translateY/);
    expect(rules[0]).not.toMatch(/\btop:/);
    // desktop: bottom of the start rail, never centred over the board
    expect(css).toMatch(/@media \(min-width: 1024px\)[\s\S]*data-rht-toaster[\s\S]*inset-inline-end:\s*auto\s*!important/);
  });

  // The box is invisible but as big as the screen: moving it by top or bottom scored 0.2-0.46 of layout shift each round.
  it('never moves the toast box by top or bottom at any size', () => {
    const lanes = css.match(new RegExp(`\\.${ROUND_FRAME_LANE_CLASS}\\s+:global\\(\\[data-rht-toaster\\]\\)\\s*\\{[^}]*\\}`, 'g')) ?? [];
    expect(lanes).toHaveLength(3);
    for (const lane of lanes) {
      expect(lane).toMatch(/transform:\s*translateY/);
      expect(lane).not.toMatch(/[\s;{](top|bottom)\s*:/);
    }
  });
});
