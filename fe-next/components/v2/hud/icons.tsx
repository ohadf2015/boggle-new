/** Line icons drawn for v2, in one weight. */
const P = {
  back: 'M15 5l-7 7 7 7',
  share: 'M12 15V4m-4 4l4-4 4 4M5 13v6h14v-6',
  sound: 'M4 9v6h4l5 4V5L8 9zm12 0c1.6 1.8 1.6 4.2 0 6m2.5-9c3.4 3.6 3.4 8.4 0 12',
  mute: 'M4 9v6h4l5 4V5L8 9zm12 0l5 6m0-6l-5 6',
  check: 'M5 13l5 5 9-11',
  del: 'M9 5h11v14H9l-6-7zM12 9l5 6m0-6l-5 6',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  hat: 'M4 18h16M6 18c0-5 2-11 6-13 4 2 6 8 6 13',
  close: 'M6 6l12 12M18 6L6 18',
  left: 'M4 12h15M10 6l-6 6 6 6',
  right: 'M20 12H5M14 6l6 6-6 6',
  star: 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.800z',
  globe: 'M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c-5 5-5 12 0 17M12 3.500c5 5 5 12 0 17',
  crowd: 'M8.500 8.500a2.600 2.600 0 1 0-5.200 0 2.600 2.600 0 1 0 5.200 0M20.700 8.500a2.600 2.600 0 1 0-5.200 0 2.600 2.600 0 1 0 5.200 0M14.800 6a2.800 2.800 0 1 0-5.600 0 2.800 2.800 0 1 0 5.600 0M2 18c0-5 7-5 7-1M22 18c0-5-7-5-7-1M7.500 20c0-9 9-9 9 0',
  blast: 'M4 13h7v7H4zM13 13h7v7h-7zM4 4h7v7H4zM16.500 3v3M21 7.500h-3M20 3.500l-2 2M14 10l1.500-1.500',
  heart: 'M12 20C5 15 3 11.500 4.500 8S10 5.500 12 8.500C14 5.500 18 4.500 19.500 8S19 15 12 20z',
  vowels: 'M4 18L9 5l5 13M6 13.500h6M20 18v-6m0 3a2.700 2.700 0 1 1-5 0 2.700 2.700 0 1 1 5 0',
  long: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',
  short: 'M3 12h6M15 12h6M6 9l3 3-3 3M18 9l-3 3 3 3',
  bomb: 'M17 15a6.500 6.500 0 1 1-13 0 6.500 6.500 0 1 1 13 0M15 10l3-3M18 7c1-2 2-2 3-1',
  moves: 'M12 4v16M4 12h16M12 4l-2.500 2.500M12 4l2.500 2.500M20 12l-2.500-2.500M20 12l-2.500 2.500',
  pick: 'M5 20L15 9M8 5c5-1 10 2 12 8',
  echo: 'M5 9v6M9 6v12M14 9v6M18 6v12',
  gem: 'M7 5h10l4 5-9 10L3 10zM3 10h18M9 10l3 10 3-10',
  crown: 'M4 18h16M4 18L3 8l5 4 4-7 4 7 5-4-1 10',
  turn: 'M19 12a7 7 0 1 1-2.500-5.400M17 2.500v4.500h-4.500',
  save: 'M12 4v11m-4-4l4 4 4-4M5 17v3h14v-3',
} as const;

export type IconName = keyof typeof P;
export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}

const FACES: Record<string, string> = {
  wave: 'M5 21c-1-4 0-8 2-10l3 4M8 12L6.500 6M10.500 11L9.500 4.500M13.500 11l0-6M16 12.500l1.500-5M16 12c2 4 1 8-3 9',
  laugh: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8 10l1.500-1.200L11 10M13 10l1.500-1.200L16 10M7.500 13.500h9c-.5 3-2.500 4.200-4.500 4.200s-4-1.200-4.500-4.200z',
  love: 'M12 20C5 15 3 11.500 4.500 8S10 5.500 12 8.500C14 5.500 18 4.500 19.500 8S19 15 12 20z',
  wow: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M9 10v.1M15 10v.1M10 15.500a2 2.300 0 1 0 4 0 2 2.300 0 1 0-4 0',
  grr: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M7.500 8.500l3 1.500M16.500 8.500l-3 1.500M8 16l1.500-1.500L11 16l1.500-1.500L14 16l1.500-1.500',
  dance: 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 1 1 5 0M19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 1 1 5 0',
};
export function Face({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={FACES[name]} />
    </svg>
  );
}
