'use client';

import { useEffect } from 'react';

const FLIGHT_MS = 520;
// lucide "heart", filled; inline because this chip is built outside React.
const HEART_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="currentColor" stroke-width="2" style="display:inline;vertical-align:-2px;margin-inline-start:2px"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';

/** Flies a small "+N heart" chip from the stage payout to the life-bar heart, then thumps the heart. */
export function flyLife(from: Element, to: Element, amount: number) {
  if (typeof from.animate !== 'function') return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const chip = document.createElement('span');
  chip.dataset.testid = 'hunt-life-flight';
  chip.setAttribute('aria-hidden', 'true');
  chip.textContent = `+${amount}`;
  chip.insertAdjacentHTML('beforeend', HEART_SVG);
  chip.className = 'fixed z-50 pointer-events-none rounded-full border-2 border-neo-black bg-neo-pink px-2 py-0.5 text-sm font-black text-neo-white shadow-hard-sm';
  chip.style.left = `${a.left + a.width / 2}px`;
  chip.style.top = `${a.top + a.height / 2}px`;
  document.body.append(chip);
  // The payout itself makes the trip, so it isn't on screen twice.
  (from as HTMLElement).style.visibility = 'hidden';
  const settle = () => {
    chip.remove();
    (from as HTMLElement).style.visibility = '';
  };
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const flight = chip.animate(
    [
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 30}px)) scale(1.15)`, opacity: 1, offset: 0.45 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.45)`, opacity: 0.6 },
    ],
    { duration: FLIGHT_MS, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' },
  );
  void flight.finished.then(() => {
    settle();
    to.animate?.(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }],
      { duration: 280, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );
  }, settle);
}

export function HuntLifeFlight({ seq, amount, calm }: { seq: number; amount: number | null; calm: boolean }) {
  useEffect(() => {
    if (calm || !amount) return undefined;
    // After the verdict's frame paints, so reading positions reuses that layout instead of forcing one.
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        const from = document.querySelector('[data-testid="hunt-stage-points"]');
        const to = document.querySelector('[data-testid="life-bar-heart"]');
        if (from && to) flyLife(from, to, amount);
      }, 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [seq, amount, calm]);
  return null;
}
