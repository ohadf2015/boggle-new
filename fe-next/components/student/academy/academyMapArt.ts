export type AcademyMapArt = 'portrait' | 'landscape';

export const ACADEMY_MAP_SIZES = '100vw';

export const academyMapSrc = (art: AcademyMapArt) => `/images/education/academy-map-${art}.webp`;
