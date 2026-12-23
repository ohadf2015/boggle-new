import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/components/board/usePrefersReducedMotion';

/** Height of a word group's title and first row of words. */
const FIRST_WORDS_PX = 130;

/** True when the heading and the first words show clear of the fixed header, the bottom bars and the on-screen keyboard. */
function isOnScreen(region: HTMLElement): boolean {
  const headerSpace = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const view = window.visualViewport;
  const bottomBars = parseFloat(getComputedStyle(region).scrollMarginBottom) || 0;
  const fold = (view ? view.offsetTop + view.height : window.innerHeight) - bottomBars;
  const block = (region.querySelector('[data-result-block]') ?? region).getBoundingClientRect();
  return (
    region.getBoundingClientRect().top >= headerSpace &&
    Math.min(block.bottom, block.top + FIRST_WORDS_PX) <= fold
  );
}

/** Brings the answer to a search into view, unless it is on screen already or the visitor went on typing. */
export function useRevealResults() {
  const regionRef = useRef<HTMLElement>(null);
  const typedSinceSearch = useRef(false);
  const [answers, setAnswers] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const behavior = useRef<ScrollBehavior>('smooth');
  behavior.current = reducedMotion ? 'auto' : 'smooth';

  useEffect(() => {
    const region = regionRef.current;
    if (!answers || !region) return;
    region.scrollTop = 0;
    if (typedSinceSearch.current || isOnScreen(region)) return;
    // Taking focus from the letters box also closes the phone keyboard.
    region.focus({ preventScroll: true });
    region.scrollIntoView?.({ block: 'nearest', behavior: behavior.current });
  }, [answers]);

  return {
    regionRef,
    onSearch: useCallback(() => { typedSinceSearch.current = false; }, []),
    onTyping: useCallback(() => { typedSinceSearch.current = true; }, []),
    onAnswer: useCallback(() => setAnswers((n) => n + 1), []),
  };
}
