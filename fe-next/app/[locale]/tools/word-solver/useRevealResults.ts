import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/components/board/usePrefersReducedMotion';

/** Height of a word group's title and first row of words. */
const FIRST_WORDS_PX = 130;
/** How long a glide the page started itself (reveal, focus on the letters box) can last. */
const OWN_SCROLL_MS = 1000;
const PERSON_EVENTS = ['pointerdown', 'wheel', 'touchmove', 'focusin', 'input'] as const;

/** Pixels to scroll until the heading and the first words show clear of the fixed header and the bottom bars; 0 when they do. */
function distanceToFirstWords(region: HTMLElement, viewBottom: number): number {
  const headerSpace = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const bottomBars = parseFloat(getComputedStyle(region).scrollMarginBottom) || 0;
  const aboveHeader = region.getBoundingClientRect().top - headerSpace;
  if (aboveHeader < 0) return aboveHeader;
  const block = (region.querySelector('[data-result-block]') ?? region).getBoundingClientRect();
  const belowFold = Math.min(block.bottom, block.top + FIRST_WORDS_PX) - (viewBottom - bottomBars);
  return Math.ceil(Math.min(Math.max(belowFold, 0), aboveHeader));
}

/** Brings the first words of an answer into view, unless they show already or the visitor did anything since searching. */
export function useRevealResults() {
  const regionRef = useRef<HTMLElement>(null);
  const actedSinceSearch = useRef(false);
  const ownScrollUntil = useRef(0);
  const viewHeightAtSearch = useRef(0);
  const [answers, setAnswers] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const behavior = useRef<ScrollBehavior>('smooth');
  behavior.current = reducedMotion ? 'auto' : 'smooth';

  useEffect(() => {
    const acted = () => { actedSinceSearch.current = true; };
    const onKey = (e: KeyboardEvent) => { if (!e.repeat) acted(); };
    // Scrollbars and screen readers scroll without any other event. A phone keyboard that opens or closes scrolls too.
    const onScroll = (e: Event) => {
      const sameView = (window.visualViewport?.height ?? 0) === viewHeightAtSearch.current;
      if (e.target === document && sameView && performance.now() > ownScrollUntil.current) acted();
    };
    // Capture: the key or tap that starts a search is seen before onSearch resets the flag.
    const options = { capture: true, passive: true };
    PERSON_EVENTS.forEach((type) => window.addEventListener(type, acted, options));
    window.addEventListener('keydown', onKey, options);
    window.addEventListener('scroll', onScroll, options);
    return () => {
      PERSON_EVENTS.forEach((type) => window.removeEventListener(type, acted, options));
      window.removeEventListener('keydown', onKey, options);
      window.removeEventListener('scroll', onScroll, options);
    };
  }, []);

  useEffect(() => {
    const region = regionRef.current;
    if (!answers || !region) return;
    region.scrollTop = 0;
    const view = window.visualViewport;
    const seen = view ? view.offsetTop + view.height : window.innerHeight;
    if (actedSinceSearch.current || !distanceToFirstWords(region, seen)) return;
    // Taking focus from the letters box also closes the phone keyboard, so the scroll counts the full height.
    region.focus({ preventScroll: true });
    ownScrollUntil.current = performance.now() + OWN_SCROLL_MS;
    window.scrollBy({ top: distanceToFirstWords(region, window.innerHeight), behavior: behavior.current });
  }, [answers]);

  return {
    regionRef,
    onSearch: useCallback(() => {
      actedSinceSearch.current = false;
      ownScrollUntil.current = performance.now() + OWN_SCROLL_MS;
      viewHeightAtSearch.current = window.visualViewport?.height ?? 0;
    }, []),
    onAnswer: useCallback(() => setAnswers((n) => n + 1), []),
  };
}
